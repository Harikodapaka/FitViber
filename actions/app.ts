"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
	customExerciseSchema,
	onboardingSchema,
	settingsSchema,
	templateSchema,
} from "@/lib/validation";
import { exerciseCatalog } from "@/lib/catalog";
import type { TemplateExercise, UserSettings, WorkoutTemplate } from "@/lib/models";
import { getDb } from "@/lib/db";
import { getExercises, requireUserId } from "@/lib/queries";
import { convertWeight } from "@/lib/presentation";
import { validationMessage, type ActionState } from "@/lib/action-state";
import { isCardioExercise } from "@/lib/exercise-kind";

function parseEquipment(formData: FormData) {
	const selected = formData.getAll("equipment").map(String);
	return selected.length ? selected : ["bodyweight"];
}

function makeStarterTemplates(
	userId: string,
	settings: {
		equipment: string[];
		daysPerWeek: number;
		experience: string;
		defaultRestSeconds: number;
		units: "kg" | "lb";
	},
) {
	const allowed = new Set(settings.equipment);
	const available = exerciseCatalog.filter((exercise) =>
		exercise.equipment.some((item) => item === "bodyweight" || allowed.has(item)),
	);
	const count = Math.min(settings.daysPerWeek, 3);
	const exerciseCount = settings.experience === "new" ? 4 : 5;
	return Array.from({ length: count }, (_, day) => {
		const offset = day * exerciseCount;
		const chosen = Array.from(
			{ length: exerciseCount },
			(_, index) => available[(offset + index) % available.length],
		);
		const exercises: TemplateExercise[] = chosen.map((exercise) => ({
			exerciseId: exercise.id,
			name: exercise.name,
			muscleGroups: exercise.muscleGroups,
			equipment: exercise.equipment,
			description: exercise.description,
			sets: Array.from(
				{ length: isCardioExercise(exercise) ? 1 : settings.experience === "new" ? 2 : 3 },
				() => ({
					targetReps: 8,
					restSeconds: settings.defaultRestSeconds,
				}),
			),
		}));
		return {
			_id: new ObjectId(),
			userId,
			name: `My Workout ${day + 1}`,
			units: settings.units,
			description: `A personal starter template based on your equipment and weekly schedule.`,
			starter: true,
			exercises,
			createdAt: new Date(),
			updatedAt: new Date(),
		} satisfies WorkoutTemplate;
	});
}

export async function saveOnboarding(
	_previousState: ActionState,
	formData: FormData,
): Promise<ActionState> {
	const userId = await requireUserId();
	const result = onboardingSchema.safeParse({
		units: formData.get("units"),
		defaultRestSeconds: formData.get("defaultRestSeconds"),
		equipment: parseEquipment(formData),
		daysPerWeek: formData.get("daysPerWeek"),
		experience: formData.get("experience"),
	});
	if (!result.success) return { error: validationMessage(result.error) };
	const parsed = result.data;
	const db = await getDb();
	await db.collection<UserSettings>("settings").updateOne(
		{ userId },
		{
			$set: { ...parsed, onboardingComplete: true, updatedAt: new Date() },
			$setOnInsert: { userId, createdAt: new Date() },
		},
		{ upsert: true },
	);
	const templates = db.collection<WorkoutTemplate>("templates");
	if ((await templates.countDocuments({ userId })) === 0) {
		await templates.insertMany(makeStarterTemplates(userId, parsed));
	}
	revalidatePath("/");
	redirect("/");
}

export async function saveSettings(
	_previousState: ActionState,
	formData: FormData,
): Promise<ActionState> {
	const userId = await requireUserId();
	const result = settingsSchema.safeParse({
		units: formData.get("units"),
		defaultRestSeconds: formData.get("defaultRestSeconds"),
		age: formData.get("age"),
		bodyWeight: formData.get("bodyWeight"),
		height: formData.get("height"),
		equipment: parseEquipment(formData),
		daysPerWeek: formData.get("daysPerWeek"),
		experience: formData.get("experience"),
	});
	if (!result.success) return { error: validationMessage(result.error) };
	const parsed = result.data;
	const db = await getDb();
	const settings = db.collection<UserSettings>("settings");
	const current = await settings.findOne({ userId });
	const bodyWeight =
		parsed.bodyWeight !== undefined &&
		current?.bodyWeight === parsed.bodyWeight &&
		current.units !== parsed.units
			? convertWeight(parsed.bodyWeight, current.units, parsed.units)
			: parsed.bodyWeight;
	await settings.updateOne(
		{ userId },
		{
			$set: {
				...parsed,
				bodyWeight,
				bodyWeightUnits: parsed.units,
				onboardingComplete: true,
				updatedAt: new Date(),
			},
		},
	);
	revalidatePath("/");
	revalidatePath("/settings");
	return { success: "Settings saved." };
}

async function buildTemplate(input: unknown, userId: string, id?: ObjectId) {
	const result = templateSchema.safeParse(input);
	if (!result.success) throw new Error(validationMessage(result.error));
	const parsed = result.data;
	const allExercises = await getExercises(userId);
	const db = await getDb();
	const settings = await db.collection<UserSettings>("settings").findOne({ userId });
	const mapped: TemplateExercise[] = parsed.exercises.map((item) => {
		const exercise = allExercises.find((entry) => entry.id === item.exerciseId);
		if (!exercise) throw new Error("Choose an exercise from the library.");
		return {
			exerciseId: exercise.id,
			name: exercise.name,
			muscleGroups: exercise.muscleGroups,
			equipment: exercise.equipment,
			description: exercise.description,
			sets: item.sets.map((set) => ({
				targetReps: set.reps,
				...(isCardioExercise(exercise) || set.weight === undefined
					? {}
					: { targetWeight: set.weight }),
				restSeconds: set.restSeconds,
			})),
		};
	});
	return {
		...(id ? { _id: id } : { _id: new ObjectId() }),
		userId,
		name: parsed.name,
		units: settings?.units ?? "kg",
		description: parsed.description,
		starter: false,
		exercises: mapped,
		createdAt: new Date(),
		updatedAt: new Date(),
	} satisfies WorkoutTemplate;
}

export async function createTemplate(formData: FormData) {
	const userId = await requireUserId();
	const exerciseJson = JSON.parse(String(formData.get("exercises") ?? "[]"));
	const template = await buildTemplate(
		{
			name: formData.get("name"),
			description: formData.get("description") ?? "",
			exercises: exerciseJson,
		},
		userId,
	);
	const db = await getDb();
	await db.collection<WorkoutTemplate>("templates").insertOne(template);
	revalidatePath("/templates");
	redirect("/templates");
}

export async function updateTemplate(id: string, formData: FormData) {
	const userId = await requireUserId();
	if (!ObjectId.isValid(id)) throw new Error("Template not found.");
	const db = await getDb();
	const templates = db.collection<WorkoutTemplate>("templates");
	const existing = await templates.findOne({ _id: new ObjectId(id), userId });
	if (!existing) throw new Error("Template not found.");
	const template = await buildTemplate(
		{
			name: formData.get("name"),
			description: formData.get("description") ?? "",
			exercises: JSON.parse(String(formData.get("exercises") ?? "[]")),
		},
		userId,
		new ObjectId(id),
	);
	template.createdAt = existing.createdAt;
	const result = await templates.replaceOne({ _id: new ObjectId(id), userId }, template);
	if (!result.matchedCount) throw new Error("Template not found.");
	revalidatePath("/templates");
	redirect("/templates");
}

export async function deleteTemplate(formData: FormData) {
	const userId = await requireUserId();
	const id = String(formData.get("id") ?? "");
	if (!ObjectId.isValid(id)) return;
	const db = await getDb();
	await db.collection<WorkoutTemplate>("templates").deleteOne({ _id: new ObjectId(id), userId });
	revalidatePath("/templates");
}

export async function duplicateTemplate(formData: FormData) {
	const userId = await requireUserId();
	const id = String(formData.get("id") ?? "");
	if (!ObjectId.isValid(id)) return;
	const db = await getDb();
	const template = await db
		.collection<WorkoutTemplate>("templates")
		.findOne({ _id: new ObjectId(id), userId });
	if (!template) return;
	await db.collection<WorkoutTemplate>("templates").insertOne({
		...template,
		_id: new ObjectId(),
		name: `${template.name} copy`,
		starter: false,
		createdAt: new Date(),
		updatedAt: new Date(),
	});
	revalidatePath("/templates");
}

export async function createCustomExercise(
	_previousState: ActionState,
	formData: FormData,
): Promise<ActionState> {
	const userId = await requireUserId();
	const result = customExerciseSchema.safeParse({
		name: formData.get("name"),
		muscleGroups: formData.get("muscleGroups"),
		equipment: formData.get("equipment"),
		description: formData.get("description") ?? "",
	});
	if (!result.success) return { error: validationMessage(result.error) };
	const parsed = result.data;
	const db = await getDb();
	await db.collection("custom_exercises").insertOne({
		userId,
		id: `custom-${new ObjectId().toString()}`,
		name: parsed.name,
		muscleGroups: parsed.muscleGroups
			.split(",")
			.map((value) => value.trim())
			.filter(Boolean),
		equipment: parsed.equipment
			.split(",")
			.map((value) => value.trim())
			.filter(Boolean),
		description: parsed.description,
		createdAt: new Date(),
	});
	revalidatePath("/exercises");
	redirect("/exercises");
}

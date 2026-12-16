"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import type { SessionExercise, UserSettings, WorkoutSession, WorkoutTemplate } from "@/lib/models";
import { getExercises, requireUserId } from "@/lib/queries";
import { logSetSchema } from "@/lib/validation";
import { isCardioExercise } from "@/lib/exercise-kind";
import { convertWeight, loggedExercises } from "@/lib/presentation";
import { validationMessage, type ActionState } from "@/lib/action-state";

async function lastSetForExercise(
	userId: string,
	exerciseId: string,
): Promise<{ reps?: number; weight?: number; units?: "kg" | "lb" }> {
	const db = await getDb();
	const sessions = await db
		.collection<WorkoutSession>("sessions")
		.find({ userId, status: "completed", "exercises.exerciseId": exerciseId })
		.sort({ completedAt: -1 })
		.limit(20)
		.toArray();
	for (const session of sessions) {
		const exercise = session.exercises.find((entry) => entry.exerciseId === exerciseId);
		const set = exercise?.sets.filter((entry) => entry.completedAt).at(-1);
		if (set)
			return {
				reps: typeof set.actualReps === "number" ? set.actualReps : undefined,
				weight: typeof set.actualWeight === "number" ? set.actualWeight : undefined,
				units: session.units,
			};
	}
	return {};
}

export async function startWorkout(formData: FormData) {
	const userId = await requireUserId();
	const db = await getDb();
	const existing = await db
		.collection<WorkoutSession>("sessions")
		.findOne({ userId, status: { $in: ["active", "paused"] } }, { sort: { createdAt: -1 } });
	if (existing) redirect(`/workout/${existing._id.toString()}`);
	const settings = await db.collection<UserSettings>("settings").findOne({ userId });
	const units = settings?.units ?? "kg";
	const templateId = String(formData.get("templateId") ?? "");
	let template: WorkoutTemplate | null = null;
	if (templateId) {
		if (!ObjectId.isValid(templateId)) throw new Error("Template not found.");
		template = await db
			.collection<WorkoutTemplate>("templates")
			.findOne({ _id: new ObjectId(templateId), userId });
		if (!template) throw new Error("Template not found.");
	}
	const exercises: SessionExercise[] = [];
	for (const exercise of template?.exercises ?? []) {
		const last = await lastSetForExercise(userId, exercise.exerciseId);
		exercises.push({
			exerciseId: exercise.exerciseId,
			name: exercise.name,
			muscleGroups: exercise.muscleGroups,
			equipment: exercise.equipment,
			description: exercise.description,
			sets: exercise.sets.map((set) => ({
				...set,
				targetWeight: convertWeight(set.targetWeight, template?.units ?? units, units),
				lastReps: last.reps,
				lastWeight: convertWeight(last.weight, last.units ?? units, units),
			})),
		});
	}
	const session: WorkoutSession = {
		_id: new ObjectId(),
		userId,
		...(template ? { templateId: template._id.toString(), templateName: template.name } : {}),
		name: template?.name ?? "Quick Workout",
		units,
		status: "active",
		exercises,
		startedAt: new Date(),
		pausedDurationMs: 0,
		createdAt: new Date(),
	};
	await db.collection<WorkoutSession>("sessions").insertOne(session);
	redirect(`/workout/${session._id.toString()}`);
}

export async function addExerciseToWorkout(formData: FormData) {
	const userId = await requireUserId();
	const sessionId = String(formData.get("sessionId") ?? "");
	const exerciseId = String(formData.get("exerciseId") ?? "");
	if (!ObjectId.isValid(sessionId)) throw new Error("Workout not found.");
	const db = await getDb();
	const session = await db
		.collection<WorkoutSession>("sessions")
		.findOne({ _id: new ObjectId(sessionId), userId, status: { $in: ["active", "paused"] } });
	if (!session) throw new Error("This workout is no longer active.");
	const exercise = (await getExercises(userId)).find((entry) => entry.id === exerciseId);
	if (!exercise) throw new Error("Choose an exercise from the library.");
	const settings = await db.collection<UserSettings>("settings").findOne({ userId });
	const last = await lastSetForExercise(userId, exerciseId);
	const newExercise: SessionExercise = {
		exerciseId: exercise.id,
		name: exercise.name,
		muscleGroups: exercise.muscleGroups,
		equipment: exercise.equipment,
		description: exercise.description,
		sets: Array.from({ length: isCardioExercise(exercise) ? 1 : 3 }, () => ({
			targetReps: 8,
			restSeconds: settings?.defaultRestSeconds ?? 90,
			lastReps: last.reps,
			lastWeight: convertWeight(
				last.weight,
				last.units ?? settings?.units ?? "kg",
				settings?.units ?? "kg",
			),
		})),
	};
	await db
		.collection<WorkoutSession>("sessions")
		.updateOne(
			{ _id: session._id, userId, status: { $in: ["active", "paused"] } },
			{ $push: { exercises: newExercise } },
		);
	revalidatePath(`/workout/${sessionId}`);
}

export async function addSetToExercise(formData: FormData) {
	const userId = await requireUserId();
	const sessionId = String(formData.get("sessionId") ?? "");
	const exerciseIndex = Number(formData.get("exerciseIndex"));
	if (!ObjectId.isValid(sessionId) || !Number.isInteger(exerciseIndex) || exerciseIndex < 0) return;
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({
		_id: new ObjectId(sessionId),
		userId,
		status: { $in: ["active", "paused"] },
	});
	const exercise = session?.exercises[exerciseIndex];
	if (!session || !exercise) return;
	const last = exercise.sets.at(-1);
	await sessions.updateOne(
		{ _id: session._id, userId, status: { $in: ["active", "paused"] } },
		{
			$push: {
				[`exercises.${exerciseIndex}.sets`]: {
					targetReps: last?.targetReps ?? 8,
					...(last?.targetWeight === undefined ? {} : { targetWeight: last.targetWeight }),
					restSeconds: last?.restSeconds ?? 90,
					lastReps: last?.actualReps ?? last?.lastReps,
					lastWeight: last?.actualWeight ?? last?.lastWeight,
				},
			},
		},
	);
	revalidatePath(`/workout/${sessionId}`);
}

export async function removeExerciseFromWorkout(formData: FormData) {
	const userId = await requireUserId();
	const sessionId = String(formData.get("sessionId") ?? "");
	const exerciseIndex = Number(formData.get("exerciseIndex"));
	if (!ObjectId.isValid(sessionId) || !Number.isInteger(exerciseIndex) || exerciseIndex < 0) return;
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({
		_id: new ObjectId(sessionId),
		userId,
		status: { $in: ["active", "paused"] },
	});
	if (!session?.exercises[exerciseIndex]) return;
	const exercises = session.exercises.filter((_, index) => index !== exerciseIndex);
	await sessions.updateOne(
		{ _id: session._id, userId, status: { $in: ["active", "paused"] } },
		{ $set: { exercises } },
	);
	revalidatePath(`/workout/${sessionId}`);
}

export async function removeSetFromExercise(formData: FormData) {
	const userId = await requireUserId();
	const sessionId = String(formData.get("sessionId") ?? "");
	const exerciseIndex = Number(formData.get("exerciseIndex"));
	const setIndex = Number(formData.get("setIndex"));
	if (
		!ObjectId.isValid(sessionId) ||
		!Number.isInteger(exerciseIndex) ||
		exerciseIndex < 0 ||
		!Number.isInteger(setIndex) ||
		setIndex < 0
	)
		return;
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({
		_id: new ObjectId(sessionId),
		userId,
		status: { $in: ["active", "paused"] },
	});
	if (!session?.exercises[exerciseIndex]?.sets[setIndex]) return;
	session.exercises[exerciseIndex].sets.splice(setIndex, 1);
	await sessions.updateOne(
		{ _id: session._id, userId, status: { $in: ["active", "paused"] } },
		{ $set: { exercises: session.exercises } },
	);
	revalidatePath(`/workout/${sessionId}`);
}

export async function logSet(
	_previousState: ActionState,
	formData: FormData,
): Promise<ActionState> {
	const userId = await requireUserId();
	const result = logSetSchema.safeParse({
		sessionId: formData.get("sessionId"),
		exerciseIndex: formData.get("exerciseIndex"),
		setIndex: formData.get("setIndex"),
		reps: formData.get("reps"),
		weight: formData.get("weight") ?? 0,
	});
	if (!result.success) return { error: validationMessage(result.error) };
	const parsed = result.data;
	if (!ObjectId.isValid(parsed.sessionId))
		return { error: "This workout could not be found. Refresh and try again." };
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({
		_id: new ObjectId(parsed.sessionId),
		userId,
		status: { $in: ["active", "paused"] },
	});
	const set = session?.exercises[parsed.exerciseIndex]?.sets[parsed.setIndex];
	if (!session || !set)
		return { error: "This set is no longer available. Refresh the workout and try again." };
	const weightText = String(formData.get("weight") ?? "").trim();
	const weight = weightText ? Number(weightText) : undefined;
	if (weight !== undefined && (!Number.isFinite(weight) || weight < 0 || weight > 2000))
		return { error: "Enter a valid weight, or leave it blank." };
	const now = new Date();
	const path = `exercises.${parsed.exerciseIndex}.sets.${parsed.setIndex}`;
	const restEndsAt =
		session.status === "active" && !set.completedAt && set.restSeconds > 0
			? new Date(now.getTime() + set.restSeconds * 1000)
			: undefined;
	const setUpdates: Record<string, unknown> = {
		[`${path}.actualReps`]: parsed.reps,
		[`${path}.completedAt`]: now,
	};
	const unset: Record<string, ""> = {};
	if (weight === undefined) unset[`${path}.actualWeight`] = "";
	else setUpdates[`${path}.actualWeight`] = weight;
	for (let index = 0; index < session.exercises[parsed.exerciseIndex].sets.length; index++) {
		if (
			index === parsed.setIndex ||
			session.exercises[parsed.exerciseIndex].sets[index].completedAt
		)
			continue;
		const otherPath = `exercises.${parsed.exerciseIndex}.sets.${index}`;
		setUpdates[`${otherPath}.draftReps`] = parsed.reps;
		if (weight === undefined) unset[`${otherPath}.draftWeight`] = "";
		else setUpdates[`${otherPath}.draftWeight`] = weight;
	}
	await sessions.updateOne(
		{ _id: session._id, userId, status: { $in: ["active", "paused"] } },
		{
			$set: { ...setUpdates, ...(restEndsAt ? { restTimerEndsAt: restEndsAt } : {}) },
			$unset: {
				...unset,
				...(session.status === "active"
					? restEndsAt
						? { pausedRestSeconds: "" }
						: !set.completedAt
							? { restTimerEndsAt: "", pausedRestSeconds: "" }
							: {}
					: {}),
			},
		},
	);
	revalidatePath(`/workout/${parsed.sessionId}`);
	return {};
}

export async function adjustRestTimer(formData: FormData) {
	const userId = await requireUserId();
	const id = String(formData.get("sessionId") ?? "");
	const delta = Math.max(-600, Math.min(600, Number(formData.get("delta") ?? 0)));
	if (!ObjectId.isValid(id) || !Number.isFinite(delta)) return;
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({
		_id: new ObjectId(id),
		userId,
		status: { $in: ["active", "paused"] },
	});
	if (!session) return;
	const current =
		session.status === "paused"
			? (session.pausedRestSeconds ?? 0)
			: session.restTimerEndsAt
				? Math.max(0, Math.ceil((session.restTimerEndsAt.getTime() - Date.now()) / 1000))
				: 0;
	const next = Math.max(0, Math.min(600, current + delta));
	await sessions.updateOne(
		{ _id: session._id, userId, status: session.status },
		session.status === "paused"
			? { $set: { pausedRestSeconds: next } }
			: next === 0
				? { $unset: { restTimerEndsAt: "" } }
				: { $set: { restTimerEndsAt: new Date(Date.now() + next * 1000) } },
	);
	revalidatePath(`/workout/${id}`);
}

export async function skipRestTimer(formData: FormData) {
	const userId = await requireUserId();
	const id = String(formData.get("sessionId") ?? "");
	if (!ObjectId.isValid(id)) return;
	const db = await getDb();
	await db
		.collection<WorkoutSession>("sessions")
		.updateOne(
			{ _id: new ObjectId(id), userId, status: { $in: ["active", "paused"] } },
			{ $unset: { restTimerEndsAt: "", pausedRestSeconds: "" } },
		);
	revalidatePath(`/workout/${id}`);
}

export async function pauseWorkout(formData: FormData) {
	const userId = await requireUserId();
	const id = String(formData.get("sessionId") ?? "");
	if (!ObjectId.isValid(id)) return;
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({ _id: new ObjectId(id), userId, status: "active" });
	if (!session) return;
	const remaining = session.restTimerEndsAt
		? Math.max(0, Math.ceil((session.restTimerEndsAt.getTime() - Date.now()) / 1000))
		: 0;
	await sessions.updateOne(
		{ _id: session._id, userId, status: "active" },
		{
			$set: {
				status: "paused",
				pausedAt: new Date(),
				...(session.restTimerEndsAt ? { pausedRestSeconds: remaining } : {}),
			},
			$unset: { restTimerEndsAt: "" },
		},
	);
	revalidatePath(`/workout/${id}`);
}

export async function resumeWorkout(formData: FormData) {
	const userId = await requireUserId();
	const id = String(formData.get("sessionId") ?? "");
	if (!ObjectId.isValid(id)) return;
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({ _id: new ObjectId(id), userId, status: "paused" });
	if (!session) return;
	const now = new Date();
	const remaining = session.pausedRestSeconds ?? 0;
	await sessions.updateOne(
		{ _id: session._id, userId, status: "paused" },
		{
			$set: {
				status: "active",
				...(remaining > 0 ? { restTimerEndsAt: new Date(now.getTime() + remaining * 1000) } : {}),
			},
			$inc: {
				pausedDurationMs: Math.max(
					0,
					now.getTime() - (session.pausedAt?.getTime() ?? now.getTime()),
				),
			},
			$unset: { pausedAt: "", pausedRestSeconds: "" },
		},
	);
	revalidatePath(`/workout/${id}`);
}

export async function completeWorkout(formData: FormData) {
	const userId = await requireUserId();
	const id = String(formData.get("sessionId") ?? "");
	if (!ObjectId.isValid(id)) return;
	const db = await getDb();
	const sessions = db.collection<WorkoutSession>("sessions");
	const session = await sessions.findOne({
		_id: new ObjectId(id),
		userId,
		status: { $in: ["active", "paused"] },
	});
	if (!session) return;
	const completedAt = new Date();
	const pausedDuration =
		session.status === "paused"
			? Math.max(0, completedAt.getTime() - (session.pausedAt?.getTime() ?? completedAt.getTime()))
			: 0;
	await sessions.updateOne(
		{ _id: session._id, userId, status: { $in: ["active", "paused"] } },
		{
			$set: { status: "completed", completedAt, exercises: loggedExercises(session) },
			...(pausedDuration ? { $inc: { pausedDurationMs: pausedDuration } } : {}),
			$unset: { restTimerEndsAt: "", pausedAt: "", pausedRestSeconds: "" },
		},
	);
	revalidatePath("/history");
	revalidatePath(`/workout/${id}`);
	redirect(`/history/${id}`);
}

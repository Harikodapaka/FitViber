import "server-only";
import { ObjectId } from "mongodb";
import { auth } from "@/auth";
import { exerciseCatalog } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import type {
	CustomExercise,
	ExerciseHistoryItem,
	Units,
	UserSettings,
	WorkoutSession,
	WorkoutTemplate,
} from "@/lib/models";

export async function requireUserId() {
	const session = await auth();
	if (!session?.user?.id) throw new Error("You must be signed in.");
	return session.user.id;
}

export async function getSettings(userId: string) {
	const db = await getDb();
	const settings = db.collection<UserSettings>("settings");
	await settings.updateOne(
		{ userId },
		{
			$setOnInsert: {
				userId,
				onboardingComplete: false,
				units: "kg",
				defaultRestSeconds: 90,
				equipment: ["bodyweight"],
				daysPerWeek: 3,
				experience: "new",
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		},
		{ upsert: true },
	);
	return settings.findOne({ userId });
}

export async function getExercises(userId: string) {
	const db = await getDb();
	const custom = await db
		.collection<CustomExercise>("custom_exercises")
		.find({ userId })
		.sort({ name: 1 })
		.toArray();
	return [
		...exerciseCatalog,
		...custom.map(({ id, name, muscleGroups, equipment, description }) => ({
			id,
			name,
			muscleGroups,
			equipment,
			description,
		})),
	];
}

export async function getTemplates(userId: string) {
	const db = await getDb();
	return db
		.collection<WorkoutTemplate>("templates")
		.find({ userId })
		.sort({ updatedAt: -1 })
		.toArray();
}

export async function getActiveSession(userId: string) {
	const db = await getDb();
	return db
		.collection<WorkoutSession>("sessions")
		.findOne({ userId, status: { $in: ["active", "paused"] } }, { sort: { createdAt: -1 } });
}

export async function getSession(userId: string, id: string) {
	if (!ObjectId.isValid(id)) return null;
	const db = await getDb();
	return db.collection<WorkoutSession>("sessions").findOne({ _id: new ObjectId(id), userId });
}

export async function getExerciseHistories(
	userId: string,
	exerciseIds: string[],
	units: Units,
): Promise<Record<string, ExerciseHistoryItem[]>> {
	if (exerciseIds.length === 0) return {};
	const db = await getDb();
	const sessions = await db
		.collection<WorkoutSession>("sessions")
		.find(
			{ userId, status: "completed", "exercises.exerciseId": { $in: exerciseIds } },
			{
				projection: {
					_id: 1,
					name: 1,
					completedAt: 1,
					startedAt: 1,
					units: 1,
					"exercises.exerciseId": 1,
					"exercises.sets.actualReps": 1,
					"exercises.sets.actualWeight": 1,
					"exercises.sets.completedAt": 1,
				},
			},
		)
		.sort({ completedAt: -1 })
		.toArray();
	const histories: Record<string, ExerciseHistoryItem[]> = {};
	for (const session of sessions) {
		const exerciseSets = new Map<string, { reps: number; weight?: number }[]>();
		for (const exercise of session.exercises) {
			if (!exerciseIds.includes(exercise.exerciseId)) continue;
			const loggedSets = exercise.sets
				.filter((set) => Boolean(set.completedAt))
				.map((set) => ({
					reps: set.actualReps ?? 0,
					...(typeof set.actualWeight === "number" ? { weight: set.actualWeight } : {}),
				}));
			if (loggedSets.length) {
				exerciseSets.set(exercise.exerciseId, [
					...(exerciseSets.get(exercise.exerciseId) ?? []),
					...loggedSets,
				]);
			}
		}
		for (const [exerciseId, sets] of exerciseSets) {
			(histories[exerciseId] ??= []).push({
				id: session._id.toString(),
				name: session.name,
				date: (session.completedAt ?? session.startedAt).toISOString(),
				units: session.units ?? units,
				sets,
			});
		}
	}
	return histories;
}

export function serialize<T>(value: T): T {
	if (value instanceof Date) return value.toISOString() as T;
	if (value instanceof ObjectId) return value.toString() as T;
	if (Array.isArray(value)) return value.map(serialize) as T;
	if (value && typeof value === "object") {
		return Object.fromEntries(
			Object.entries(value).map(([key, entry]) => [key, serialize(entry)]),
		) as T;
	}
	return value;
}

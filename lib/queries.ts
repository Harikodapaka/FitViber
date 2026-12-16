import "server-only";
import { ObjectId } from "mongodb";
import { auth } from "@/auth";
import { exerciseCatalog } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import type { CustomExercise, UserSettings, WorkoutSession, WorkoutTemplate } from "@/lib/models";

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

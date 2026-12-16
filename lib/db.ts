import "server-only";
import { clientPromise } from "@/lib/mongodb";
import type { Db } from "mongodb";

let databasePromise: Promise<Db> | undefined;

export async function getDb() {
	const client = await clientPromise;
	if (!databasePromise) {
		databasePromise = (async () => {
			const db = client.db();
			await Promise.all([
				db.collection("settings").createIndex({ userId: 1 }, { unique: true }),
				db.collection("templates").createIndex({ userId: 1, updatedAt: -1 }),
				db.collection("sessions").createIndex({ userId: 1, status: 1, completedAt: -1 }),
				db.collection("custom_exercises").createIndex({ userId: 1, id: 1 }, { unique: true }),
			]);
			return db;
		})();
	}
	return await databasePromise;
}

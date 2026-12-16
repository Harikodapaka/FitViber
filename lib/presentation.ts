import type { WorkoutSession } from "@/lib/models";

export function convertWeight(value: number | undefined, from: string, to: string) {
	if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
	if (from === to) return value;
	const converted = from === "kg" && to === "lb" ? value * 2.2046226218 : value / 2.2046226218;
	return Math.round(converted * 100) / 100;
}

export function workoutStats(session: WorkoutSession) {
	const sets = session.exercises.flatMap((exercise) =>
		exercise.sets.filter((set) => set.completedAt),
	);
	const reps = sets.reduce((sum, set) => sum + (set.actualReps ?? 0), 0);
	const volume = sets.reduce(
		(sum, set) => sum + (set.actualReps ?? 0) * (set.actualWeight ?? 0),
		0,
	);
	const end = session.completedAt ?? new Date();
	const duration = Math.max(
		0,
		Math.floor((end.getTime() - session.startedAt.getTime() - session.pausedDurationMs) / 60000),
	);
	return { sets: sets.length, reps, volume, duration };
}

export function loggedExercises(session: WorkoutSession) {
	return session.exercises.filter((exercise) =>
		exercise.sets.some((set) => Boolean(set.completedAt)),
	);
}

export function formatDuration(minutes: number) {
	const hours = Math.floor(minutes / 60);
	const remaining = minutes % 60;
	return hours ? `${hours}h ${remaining}m` : `${remaining} min`;
}

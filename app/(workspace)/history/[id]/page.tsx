import { notFound } from "next/navigation";
import { WorkoutSummary } from "@/components/workout-summary";
import { getExerciseHistories, getSettings, getSession, requireUserId } from "@/lib/queries";

export default async function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const userId = await requireUserId();
	const [session, settings] = await Promise.all([getSession(userId, id), getSettings(userId)]);
	if (!session || session.status !== "completed") notFound();
	const units = session.units ?? settings?.units ?? "kg";
	const exerciseIds = [...new Set(session.exercises.map((exercise) => exercise.exerciseId))];
	const exerciseHistory = await getExerciseHistories(userId, exerciseIds, units);
	return <WorkoutSummary session={session} units={units} exerciseHistory={exerciseHistory} />;
}

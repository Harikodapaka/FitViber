import { notFound } from "next/navigation";
import { WorkoutSummary } from "@/components/workout-summary";
import { getSettings, getSession, requireUserId } from "@/lib/queries";

export default async function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const userId = await requireUserId();
	const [session, settings] = await Promise.all([getSession(userId, id), getSettings(userId)]);
	if (!session || session.status !== "completed") notFound();
	return <WorkoutSummary session={session} units={session.units ?? settings?.units ?? "kg"} />;
}

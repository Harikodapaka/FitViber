import { Badge, Card, Group, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { IconBarbell, IconChartBar, IconTrophy } from "@tabler/icons-react";
import { ProgressCharts } from "@/components/progress-charts";
import { LocalDateTime } from "@/components/local-date-time";
import { getDb } from "@/lib/db";
import { isCardioExercise } from "@/lib/exercise-kind";
import type { WorkoutSession } from "@/lib/models";
import { convertWeight, formatDuration, workoutStats } from "@/lib/presentation";
import { getSettings, requireUserId } from "@/lib/queries";

type RecordEntry = {
	exerciseId: string;
	name: string;
	weight: number;
	reps: number;
	volume: number;
	date: Date;
};

export default async function ProgressPage() {
	const userId = await requireUserId();
	const [db, settings] = await Promise.all([getDb(), getSettings(userId)]);
	const units = settings?.units ?? "kg";
	const sessions = await db
		.collection<WorkoutSession>("sessions")
		.find({ userId, status: "completed" })
		.sort({ completedAt: -1 })
		.toArray();
	const recent = sessions.slice(0, 12).reverse();
	const points = recent.map((session) => ({
		date: (session.completedAt ?? session.startedAt).toISOString(),
		volume: session.exercises.reduce(
			(sum, exercise) =>
				sum +
				exercise.sets.reduce((setSum, set) => {
					if (!set.completedAt || typeof set.actualWeight !== "number") return setSum;
					const weight = convertWeight(set.actualWeight, session.units ?? units, units) ?? 0;
					return setSum + weight * (set.actualReps ?? 0);
				}, 0),
			0,
		),
	}));
	const bests = new Map<string, RecordEntry>();
	for (const session of sessions) {
		for (const exercise of session.exercises) {
			if (isCardioExercise(exercise)) continue;
			for (const set of exercise.sets) {
				if (!set.completedAt || typeof set.actualWeight !== "number") continue;
				const weight = convertWeight(set.actualWeight, session.units ?? units, units);
				if (weight === undefined) continue;
				const reps = set.actualReps ?? 0;
				const candidate: RecordEntry = {
					exerciseId: exercise.exerciseId,
					name: exercise.name,
					weight,
					reps,
					volume: weight * reps,
					date: set.completedAt,
				};
				const current = bests.get(exercise.exerciseId);
				if (
					!current ||
					candidate.weight > current.weight ||
					(candidate.weight === current.weight && candidate.reps > current.reps)
				) {
					bests.set(exercise.exerciseId, candidate);
				}
			}
		}
	}
	const records = [...bests.values()].sort((a, b) => b.weight - a.weight);
	const totalSets = sessions.reduce((sum, session) => sum + workoutStats(session).sets, 0);
	const longest = sessions.reduce(
		(best, session) => Math.max(best, workoutStats(session).duration),
		0,
	);
	return (
		<Stack gap="lg" maw={1080} mx="auto">
			<div>
				<Group gap="xs">
					<Text c="indigo" fw={700} size="sm">
						YOUR PROGRESS
					</Text>
					<IconChartBar size={17} color="var(--mantine-color-indigo-6)" />
				</Group>
				<Title order={1} mt={4}>
					Progress &amp; records
				</Title>
				<Text c="dimmed" mt="xs">
					See the work adding up and the strongest sets you’ve logged.
				</Text>
			</div>
			<SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
				<SummaryCard
					icon={<IconTrophy size={21} />}
					label="Workouts completed"
					value={sessions.length.toLocaleString()}
					color="teal"
				/>
				<SummaryCard
					icon={<IconBarbell size={21} />}
					label="Sets logged"
					value={totalSets.toLocaleString()}
					color="indigo"
				/>
				<SummaryCard
					icon={<IconChartBar size={21} />}
					label="Longest session"
					value={sessions.length ? formatDuration(longest) : "—"}
					color="orange"
				/>
			</SimpleGrid>
			<ProgressCharts points={points} units={units} />
			<Card withBorder radius="xl" p="lg">
				<Stack gap="md">
					<div>
						<Group gap="xs">
							<ThemeIcon color="yellow" variant="light" radius="md">
								<IconTrophy size={19} />
							</ThemeIcon>
							<Title order={3}>Personal records</Title>
						</Group>
						<Text size="sm" c="dimmed" mt={4}>
							Your heaviest completed set for each weighted exercise.
						</Text>
					</div>
					{records.length ? (
						records.map((record) => (
							<Group
								key={record.exerciseId}
								justify="space-between"
								wrap="nowrap"
								className="record-row"
							>
								<div>
									<Text
										fw={600}
										size="sm"
										component="a"
										href={`/exercises/${encodeURIComponent(record.exerciseId)}`}
										className="exercise-detail-link"
									>
										{record.name}
									</Text>
									<Text size="xs" c="dimmed">
										{record.reps} reps ·{" "}
										<LocalDateTime value={record.date.toISOString()} format="date" />
									</Text>
								</div>
								<Badge size="lg" variant="light" color="indigo">
									{record.weight} {units}
								</Badge>
							</Group>
						))
					) : (
						<Text c="dimmed" py="md">
							Complete weighted sets to create your first personal record.
						</Text>
					)}
				</Stack>
			</Card>
		</Stack>
	);
}

function SummaryCard({
	icon,
	label,
	value,
	color,
}: {
	icon: React.ReactNode;
	label: string;
	value: string;
	color: string;
}) {
	return (
		<Card withBorder radius="xl" p="md">
			<Group wrap="nowrap">
				<ThemeIcon size={44} radius="md" variant="light" color={color}>
					{icon}
				</ThemeIcon>
				<div>
					<Text size="xs" c="dimmed">
						{label}
					</Text>
					<Text fw={700} size="xl">
						{value}
					</Text>
				</div>
			</Group>
		</Card>
	);
}

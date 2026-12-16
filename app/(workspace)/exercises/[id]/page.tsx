import { notFound } from "next/navigation";
import {
	Badge,
	Button,
	Card,
	Group,
	SimpleGrid,
	Stack,
	Text,
	ThemeIcon,
	Title,
} from "@mantine/core";
import { IconArrowLeft, IconBarbell, IconChartBar, IconTrophy } from "@tabler/icons-react";
import { ExerciseProgressChart, type ExerciseTrend } from "@/components/exercise-progress-chart";
import { LocalDateTime } from "@/components/local-date-time";
import { getDb } from "@/lib/db";
import { getExercises, getSettings, requireUserId } from "@/lib/queries";
import type { WorkoutSession } from "@/lib/models";
import { convertWeight } from "@/lib/presentation";

export default async function ExerciseDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const userId = await requireUserId();
	const [db, settings, exercises] = await Promise.all([
		getDb(),
		getSettings(userId),
		getExercises(userId),
	]);
	const exerciseInfo = exercises.find((exercise) => exercise.id === id);
	const sessions = await db
		.collection<WorkoutSession>("sessions")
		.find({ userId, status: "completed", "exercises.exerciseId": id })
		.sort({ completedAt: -1 })
		.limit(100)
		.toArray();
	if (!exerciseInfo && sessions.length === 0) notFound();
	const name =
		exerciseInfo?.name ??
		sessions[0].exercises.find((exercise) => exercise.exerciseId === id)?.name ??
		"Exercise";
	const muscleGroups =
		exerciseInfo?.muscleGroups ??
		sessions[0].exercises.find((exercise) => exercise.exerciseId === id)?.muscleGroups ??
		[];
	const units = settings?.units ?? "kg";
	const workouts = sessions.flatMap((session) => {
		const exercise = session.exercises.find((item) => item.exerciseId === id);
		const sets =
			exercise?.sets
				.filter((set) => set.completedAt)
				.map((set) => ({
					reps: set.actualReps ?? 0,
					weight: typeof set.actualWeight === "number" ? set.actualWeight : undefined,
				})) ?? [];
		if (!sets.length) return [];
		return [
			{
				id: session._id.toString(),
				name: session.name,
				date: (session.completedAt ?? session.startedAt).toISOString(),
				units: session.units ?? units,
				sets,
			},
		];
	});
	const points: ExerciseTrend[] = workouts
		.slice(0, 12)
		.reverse()
		.map((workout) => {
			const weights = workout.sets.flatMap((set) =>
				set.weight === undefined
					? []
					: [convertWeight(set.weight, workout.units, units) ?? set.weight],
			);
			return {
				date: workout.date,
				...(weights.length ? { bestWeight: Math.max(...weights) } : {}),
				bestReps: Math.max(...workout.sets.map((set) => set.reps)),
				volume: workout.sets.reduce(
					(total, set) =>
						total +
						(set.weight === undefined
							? 0
							: (convertWeight(set.weight, workout.units, units) ?? set.weight) * set.reps),
					0,
				),
			};
		});
	const weightedSets = workouts.flatMap((workout) =>
		workout.sets.flatMap((set) =>
			set.weight === undefined
				? []
				: [
						{
							weight: convertWeight(set.weight, workout.units, units) ?? set.weight,
							reps: set.reps,
						},
					],
		),
	);
	const heaviest = weightedSets.length
		? weightedSets.reduce((best, set) => (set.weight > best.weight ? set : best))
		: undefined;
	const mostReps = workouts
		.flatMap((workout) => workout.sets)
		.reduce<{ reps: number; weight?: number } | undefined>(
			(best, set) => (!best || set.reps > best.reps ? set : best),
			undefined,
		);
	const bestVolume = weightedSets.reduce<
		{ volume: number; weight: number; reps: number } | undefined
	>(
		(best, set) =>
			!best || set.weight * set.reps > best.volume
				? { volume: set.weight * set.reps, weight: set.weight, reps: set.reps }
				: best,
		undefined,
	);
	return (
		<Stack gap="lg" maw={1080} mx="auto">
			<Button
				component="a"
				href="/exercises"
				variant="subtle"
				leftSection={<IconArrowLeft size={16} />}
				w="fit-content"
			>
				Exercise library
			</Button>
			<div>
				<Group gap="xs">
					<Text c="indigo" fw={700} size="sm">
						EXERCISE PROFILE
					</Text>
					<IconChartBar size={17} color="var(--mantine-color-indigo-6)" />
				</Group>
				<Group justify="space-between" align="flex-start" mt={4}>
					<div>
						<Title order={1}>{name}</Title>
						<Group gap={6} mt="xs">
							{muscleGroups.map((group) => (
								<Badge key={group} variant="light" color="gray">
									{group}
								</Badge>
							))}
						</Group>
					</div>
					<Badge size="lg" variant="light" color="indigo">
						{workouts.length} workouts
					</Badge>
				</Group>
				<Text c="dimmed" mt="xs">
					Track your progress and see how your work is building over time.
				</Text>
			</div>
			<SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
				<RecordCard
					icon={<IconTrophy size={20} />}
					label="Heaviest set"
					value={heaviest ? `${heaviest.weight} ${units}` : "—"}
					detail={heaviest ? `${heaviest.reps} reps` : "No weighted sets yet"}
					color="yellow"
				/>
				<RecordCard
					icon={<IconBarbell size={20} />}
					label="Most reps in a set"
					value={mostReps ? String(mostReps.reps) : "—"}
					detail="Logged in one set"
					color="teal"
				/>
				<RecordCard
					icon={<IconChartBar size={20} />}
					label="Best set volume"
					value={bestVolume ? `${bestVolume.volume.toLocaleString()} ${units}` : "—"}
					detail={
						bestVolume
							? `${bestVolume.weight} ${units} × ${bestVolume.reps} reps`
							: "No weighted sets yet"
					}
					color="indigo"
				/>
			</SimpleGrid>
			<ExerciseProgressChart points={points} units={units} />
			<Stack gap="md">
				<div>
					<Title order={2}>Workout history</Title>
					<Text size="sm" c="dimmed">
						Your last {workouts.length} completed sessions with this exercise.
					</Text>
				</div>
				{workouts.length ? (
					workouts.map((workout) => (
						<Card
							key={workout.id}
							component="a"
							href={`/history/${workout.id}`}
							withBorder
							radius="xl"
							p="md"
							className="exercise-history-card"
						>
							<Group justify="space-between" align="flex-start" wrap="nowrap">
								<div>
									<Text fw={700}>{workout.name}</Text>
									<Text size="sm" c="dimmed">
										<LocalDateTime value={workout.date} format="date" />
									</Text>
								</div>
								<Badge variant="light" color="indigo">
									{workout.sets.length} sets
								</Badge>
							</Group>
							<Group gap="xs" mt="md" wrap="wrap">
								{workout.sets.map((set, index) => (
									<Badge key={index} variant="outline" color="gray">
										{set.reps} reps
										{set.weight === undefined ? "" : ` · ${set.weight} ${workout.units}`}
									</Badge>
								))}
							</Group>
						</Card>
					))
				) : (
					<Card withBorder radius="xl">
						<Text c="dimmed">
							No completed workouts include this exercise yet. Your history and charts will appear
							here after you log it.
						</Text>
					</Card>
				)}
			</Stack>
		</Stack>
	);
}

function RecordCard({
	icon,
	label,
	value,
	detail,
	color,
}: {
	icon: React.ReactNode;
	label: string;
	value: string;
	detail: string;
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
					<Text size="xs" c="dimmed">
						{detail}
					</Text>
				</div>
			</Group>
		</Card>
	);
}

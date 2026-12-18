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
	type MantineColor,
} from "@mantine/core";
import type { ReactNode } from "react";
import {
	IconArrowLeft,
	IconBarbell,
	IconBolt,
	IconClock,
	IconRepeat,
	IconTrophy,
} from "@tabler/icons-react";
import type { ExerciseHistoryItem, WorkoutSession } from "@/lib/models";
import { formatDuration, loggedExercises, workoutStats } from "@/lib/presentation";
import { LocalDateTime } from "@/components/local-date-time";
import { ExerciseHistoryModal } from "@/components/exercise-history-modal";

export function WorkoutSummary({
	session,
	units,
	exerciseHistory,
}: {
	session: WorkoutSession;
	units: string;
	exerciseHistory: Record<string, ExerciseHistoryItem[]>;
}) {
	const stats = workoutStats(session);
	const exercises = loggedExercises(session);
	return (
		<Stack gap="lg" maw={1000} mx="auto">
			<Button
				component="a"
				href="/history"
				variant="subtle"
				leftSection={<IconArrowLeft size={16} />}
				w="fit-content"
			>
				Back to history
			</Button>
			<Card withBorder radius="xl" className="summary-hero">
				<Group gap="md" wrap="nowrap">
					<ThemeIcon size={62} radius="xl" variant="light" color="indigo">
						<IconTrophy size={34} stroke={1.7} />
					</ThemeIcon>
					<div>
						<Badge color="teal" variant="light">
							Workout complete
						</Badge>
						<Title order={1} mt={6}>
							{session.name}
						</Title>
						<Text size="sm" c="dimmed" mt={3}>
							You showed up and put in the work.
						</Text>
						<Text c="dimmed" size="sm" mt={3}>
							{session.completedAt ? (
								<LocalDateTime value={session.completedAt.toISOString()} format="dateTime" />
							) : (
								""
							)}
						</Text>
					</div>
				</Group>
			</Card>
			<SimpleGrid cols={{ base: 2, sm: 4 }}>
				<Metric
					icon={<IconClock size={21} />}
					color="blue"
					label="Duration"
					value={formatDuration(stats.duration)}
				/>
				<Metric
					icon={<IconBarbell size={21} />}
					color="indigo"
					label="Exercises"
					value={String(exercises.length)}
				/>
				<Metric
					icon={<IconRepeat size={21} />}
					color="teal"
					label="Sets logged"
					value={String(stats.sets)}
				/>
				<Metric
					icon={<IconBolt size={21} />}
					color="orange"
					label="Total reps"
					value={String(stats.reps)}
				/>
			</SimpleGrid>
			{exercises.length > 0 && (
				<Group gap="xs" mt="xs">
					<IconBarbell size={19} />
					<Title order={2}>Your work, set by set</Title>
				</Group>
			)}
			<SimpleGrid cols={{ base: 1, md: 2 }} spacing="md" className="summary-exercises">
				{exercises.map((exercise, index) => {
					const completedSets = exercise.sets.filter((set) => Boolean(set.completedAt));
					const exerciseVolume = completedSets.reduce(
						(sum, set) =>
							sum +
							(typeof set.actualWeight === "number" ? set.actualWeight : 0) *
								(typeof set.actualReps === "number" ? set.actualReps : 0),
						0,
					);
					return (
						<Card
							key={`${exercise.exerciseId}-${index}`}
							withBorder
							radius="xl"
							className="summary-exercise-card"
						>
							<Group justify="space-between" mb="md">
								<Group gap="sm" wrap="nowrap" align="flex-start">
									<ThemeIcon size={38} radius="md" variant="light" color="indigo">
										<IconBarbell size={21} />
									</ThemeIcon>
									<div>
										<ExerciseHistoryModal
											name={exercise.name}
											muscleGroups={exercise.muscleGroups}
											units={units}
											history={exerciseHistory[exercise.exerciseId] ?? []}
										/>
										<Text size="xs" c="dimmed" mt={3}>
											{exercise.muscleGroups.join(" · ")}
										</Text>
									</div>
								</Group>
								<Badge color="teal" variant="light" radius="sm">
									{completedSets.length} sets
									{exerciseVolume > 0 ? ` · ${exerciseVolume.toLocaleString()} ${units}` : ""}
								</Badge>
							</Group>
							<div style={{ overflowX: "auto" }}>
								<table className="summary-table">
									<thead>
										<tr>
											<th>Set</th>
											<th>Reps</th>
											<th>Weight</th>
											<th>Rest</th>
										</tr>
									</thead>
									<tbody>
										{exercise.sets.map((set, setIndex) => (
											<tr key={setIndex}>
												<td>{setIndex + 1}</td>
												<td>{typeof set.actualReps === "number" ? set.actualReps : "—"}</td>
												<td>
													{typeof set.actualWeight === "number"
														? `${set.actualWeight} ${units}`
														: "—"}
												</td>
												<td>{set.restSeconds}s</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</Card>
					);
				})}
			</SimpleGrid>
		</Stack>
	);
}

function Metric({
	icon,
	color,
	label,
	value,
}: {
	icon: ReactNode;
	color: MantineColor;
	label: string;
	value: string;
}) {
	return (
		<Card withBorder radius="xl" className="summary-metric">
			<Group gap="sm" wrap="nowrap">
				<ThemeIcon size={40} radius="md" variant="light" color={color}>
					{icon}
				</ThemeIcon>
				<div>
					<Text size="xs" c="dimmed" fw={600}>
						{label}
					</Text>
					<Title order={3} size="h3" mt={2}>
						{value}
					</Title>
				</div>
			</Group>
		</Card>
	);
}

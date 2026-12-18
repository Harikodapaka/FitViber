"use client";

import { useState } from "react";
import {
	Badge,
	Button,
	Card,
	Group,
	Modal,
	Stack,
	Tabs,
	Text,
	ThemeIcon,
	Title,
} from "@mantine/core";
import { IconChartLine, IconHistory, IconTrophy } from "@tabler/icons-react";
import { ExerciseProgressChart, type ExerciseTrend } from "@/components/exercise-progress-chart";
import { LocalDateTime } from "@/components/local-date-time";
import type { ExerciseHistoryItem } from "@/lib/models";

export function ExerciseHistoryModal({
	name,
	muscleGroups,
	units,
	history,
}: {
	name: string;
	muscleGroups: string[];
	units: string;
	history: ExerciseHistoryItem[];
}) {
	const [opened, setOpened] = useState(false);
	const points: ExerciseTrend[] = history
		.slice(0, 12)
		.reverse()
		.map((workout) => {
			const weights = workout.sets.flatMap((set) =>
				set.weight === undefined ? [] : [convertWorkoutWeight(set.weight, workout.units, units)],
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
							: convertWorkoutWeight(set.weight, workout.units, units) * set.reps),
					0,
				),
			};
		});

	return (
		<>
			<Button
				variant="subtle"
				color="dark"
				className="workout-exercise-history-trigger"
				onClick={() => setOpened(true)}
				aria-label={`View history and charts for ${name}`}
			>
				<Text component="span" fw={700} size="lg" className="workout-exercise-title">
					{name}
				</Text>
				<IconChartLine size={17} />
			</Button>
			<Modal
				opened={opened}
				onClose={() => setOpened(false)}
				title={<Title order={3}>{name}</Title>}
				size="lg"
				radius="lg"
				centered
			>
				<Stack gap="md">
					<Group gap={6}>
						{muscleGroups.map((group) => (
							<Badge key={group} variant="light" color="gray">
								{group}
							</Badge>
						))}
					</Group>
					<Tabs defaultValue="history" keepMounted={false}>
						<Tabs.List grow>
							<Tabs.Tab value="history" leftSection={<IconHistory size={16} />}>
								History
							</Tabs.Tab>
							<Tabs.Tab value="charts" leftSection={<IconChartLine size={16} />}>
								Charts
							</Tabs.Tab>
						</Tabs.List>
						<Tabs.Panel value="history" pt="md">
							<Stack gap="sm" mah="60vh" style={{ overflowY: "auto" }} pr={4}>
								{history.length ? (
									history.map((workout) => (
										<Card key={workout.id} withBorder radius="md" p="sm">
											<Group justify="space-between" align="flex-start" wrap="nowrap">
												<div>
													<Text fw={600}>{workout.name}</Text>
													<Text size="xs" c="dimmed">
														<LocalDateTime value={workout.date} format="date" />
													</Text>
												</div>
												<Badge variant="light" color="indigo">
													{workout.sets.length} sets
												</Badge>
											</Group>
											<Group gap="xs" mt="sm" wrap="wrap">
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
									<Card withBorder radius="md">
										<Group>
											<ThemeIcon color="indigo" variant="light">
												<IconTrophy size={18} />
											</ThemeIcon>
											<Text size="sm" c="dimmed">
												Your completed sessions with this exercise will appear here.
											</Text>
										</Group>
									</Card>
								)}
							</Stack>
						</Tabs.Panel>
						<Tabs.Panel value="charts" pt="md">
							<ExerciseProgressChart points={points} units={units} />
						</Tabs.Panel>
					</Tabs>
				</Stack>
			</Modal>
		</>
	);
}

function convertWorkoutWeight(value: number, from: string, to: string) {
	if (from === to) return value;
	const converted = from === "kg" && to === "lb" ? value * 2.2046226218 : value / 2.2046226218;
	return Math.round(converted * 100) / 100;
}

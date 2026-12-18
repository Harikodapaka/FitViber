"use client";

import { useState, type ReactNode } from "react";
import { ActionIcon, Badge, Card, Collapse, Group, Text } from "@mantine/core";
import { IconChevronDown, IconTrash } from "@tabler/icons-react";
import { removeExerciseFromWorkout } from "@/actions/session";
import { ConfirmButton } from "@/components/confirm-button";
import { ExerciseHistoryModal } from "@/components/exercise-history-modal";
import type { ExerciseHistoryItem } from "@/lib/models";

export function WorkoutExercisePanel({
	sessionId,
	exerciseIndex,
	name,
	muscleGroups,
	units,
	setCount,
	loggedCount,
	history,
	children,
}: {
	sessionId: string;
	exerciseIndex: number;
	name: string;
	muscleGroups: string[];
	units: string;
	setCount: number;
	loggedCount: number;
	history: ExerciseHistoryItem[];
	children: ReactNode;
}) {
	const allLogged = setCount > 0 && loggedCount === setCount;
	const [collapseState, setCollapseState] = useState({ allLogged, collapsed: allLogged });
	if (collapseState.allLogged !== allLogged) {
		setCollapseState({ allLogged, collapsed: allLogged });
	}
	const collapsed = collapseState.collapsed;

	return (
		<Card withBorder radius="lg" className="workout-exercise workout-exercise-card">
			<Group align="center" wrap="nowrap" className="workout-exercise-header">
				<div className="workout-exercise-heading">
					<ActionIcon
						variant="subtle"
						color="gray"
						aria-label={collapsed ? `Expand ${name}` : `Collapse ${name}`}
						aria-expanded={!collapsed}
						onClick={() =>
							setCollapseState((current) => ({ ...current, collapsed: !current.collapsed }))
						}
					>
						<IconChevronDown
							size={18}
							style={{
								transform: collapsed ? "rotate(-90deg)" : undefined,
								transition: "transform 160ms ease",
							}}
						/>
					</ActionIcon>
					<div className="workout-exercise-heading-copy">
						<ExerciseHistoryModal
							name={name}
							muscleGroups={muscleGroups}
							units={units}
							history={history}
						/>
						<Text size="xs" c="dimmed" className="workout-exercise-muscles">
							{muscleGroups.join(" · ")}
						</Text>
					</div>
				</div>
			</Group>
			<Collapse in={!collapsed}>
				<div className="workout-exercise-content">
					<Group justify="space-between" mb="xs" wrap="nowrap">
						<Badge
							variant="light"
							color={allLogged ? "teal" : "gray"}
							className="exercise-set-progress"
						>
							{loggedCount}/{setCount} logged
						</Badge>
						<form action={removeExerciseFromWorkout}>
							<input type="hidden" name="sessionId" value={sessionId} />
							<input type="hidden" name="exerciseIndex" value={exerciseIndex} />
							<ConfirmButton
								type="submit"
								variant="subtle"
								color="red"
								size="xs"
								radius="md"
								className="remove-exercise-button"
								aria-label={`Remove ${name}`}
								confirmMessage={`Remove ${name} and its sets from this workout?`}
								confirmLabel="Remove exercise"
								leftSection={<IconTrash size={14} />}
							>
								Remove exercise
							</ConfirmButton>
						</form>
					</Group>
					{children}
				</div>
			</Collapse>
		</Card>
	);
}

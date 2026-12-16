import { notFound, redirect } from "next/navigation";
import { Badge, Button, Card, Group, Select, Stack, Text, Title } from "@mantine/core";
import {
	IconCheck,
	IconPlayerPause,
	IconPlayerPlay,
	IconPlus,
	IconTrash,
} from "@tabler/icons-react";
import {
	addExerciseToWorkout,
	addSetToExercise,
	completeWorkout,
	pauseWorkout,
	removeExerciseFromWorkout,
	removeSetFromExercise,
	resumeWorkout,
} from "@/actions/session";
import { ConfirmButton } from "@/components/confirm-button";
import { ExerciseHistoryModal } from "@/components/exercise-history-modal";
import { ExerciseSetSyncProvider } from "@/components/exercise-set-sync";
import { LogSetForm } from "@/components/log-set-form";
import { LocalDateTime } from "@/components/local-date-time";
import { RestTimer } from "@/components/rest-timer";
import {
	getExerciseHistories,
	getExercises,
	getSession,
	getSettings,
	requireUserId,
} from "@/lib/queries";
import { workoutStats } from "@/lib/presentation";
import { isCardioExercise } from "@/lib/exercise-kind";

export default async function WorkoutPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const userId = await requireUserId();
	const [session, settings, exercises] = await Promise.all([
		getSession(userId, id),
		getSettings(userId),
		getExercises(userId),
	]);
	if (!session) notFound();
	if (session.status === "completed") redirect(`/history/${id}`);
	const paused = session.status === "paused";
	const units = settings?.units ?? "kg";
	const count = workoutStats(session).sets;
	const exerciseIds = [...new Set(session.exercises.map((exercise) => exercise.exerciseId))];
	const exerciseHistory = await getExerciseHistories(userId, exerciseIds, units);

	return (
		<Stack gap="lg" maw={900} mx="auto">
			<div>
				<Badge color={paused ? "orange" : "green"} variant="light">
					{paused ? "Paused" : "In progress"}
				</Badge>
				<Title order={1} mt="sm">
					{session.name}
				</Title>
				<Text c="dimmed">
					Started <LocalDateTime value={session.startedAt.toISOString()} format="time" /> ·{" "}
					{session.exercises.length} exercises · {count} sets logged
				</Text>
			</div>
			<RestTimer
				sessionId={id}
				endsAt={session.restTimerEndsAt?.toISOString()}
				pausedSeconds={paused ? session.pausedRestSeconds : undefined}
			/>
			<Group>
				{paused ? (
					<form action={resumeWorkout}>
						<input type="hidden" name="sessionId" value={id} />
						<Button type="submit" leftSection={<IconPlayerPlay size={16} />}>
							Resume workout
						</Button>
					</form>
				) : (
					<form action={pauseWorkout}>
						<input type="hidden" name="sessionId" value={id} />
						<Button type="submit" variant="default" leftSection={<IconPlayerPause size={16} />}>
							Pause workout
						</Button>
					</form>
				)}
				<form action={completeWorkout}>
					<input type="hidden" name="sessionId" value={id} />
					<ConfirmButton
						type="submit"
						color="indigo"
						leftSection={<IconCheck size={16} />}
						confirmMessage="Complete this workout? Completed workouts are read only."
						confirmLabel="Finish workout"
					>
						Finish workout
					</ConfirmButton>
				</form>
			</Group>

			{session.exercises.map((exercise, exerciseIndex) => (
				<Card
					key={`${exercise.exerciseId}-${exerciseIndex}`}
					withBorder
					radius="lg"
					className="workout-exercise workout-exercise-card"
				>
					<Group justify="space-between" align="flex-start" mb="md">
						<div>
							<ExerciseHistoryModal
								name={exercise.name}
								muscleGroups={exercise.muscleGroups}
								units={units}
								history={exerciseHistory[exercise.exerciseId] ?? []}
							/>
							<Text size="sm" c="dimmed">
								{exercise.muscleGroups.join(" · ")}
							</Text>
						</div>
						<form action={removeExerciseFromWorkout}>
							<input type="hidden" name="sessionId" value={id} />
							<input type="hidden" name="exerciseIndex" value={exerciseIndex} />
							<ConfirmButton
								type="submit"
								variant="subtle"
								color="red"
								size="xs"
								radius="md"
								className="remove-exercise-button"
								aria-label={`Remove ${exercise.name}`}
								confirmMessage={`Remove ${exercise.name} and its sets from this workout?`}
								confirmLabel="Remove exercise"
								leftSection={<IconTrash size={14} />}
							>
								Remove exercise
							</ConfirmButton>
						</form>
					</Group>
					<ExerciseSetSyncProvider
						key={exercise.sets
							.map(
								(set) =>
									`${set.completedAt?.getTime() ?? ""}:${set.actualReps ?? ""}:${set.actualWeight ?? ""}:${set.draftReps ?? ""}:${set.draftWeight ?? ""}`,
							)
							.join("|")}
					>
						<Stack gap="sm">
							{exercise.sets.map((set, setIndex) => {
								const logged = Boolean(set.completedAt);
								const reps = logged
									? set.actualReps
									: (set.draftReps ?? set.lastReps ?? set.targetReps);
								const weight = logged
									? typeof set.actualWeight === "number"
										? set.actualWeight
										: undefined
									: typeof set.draftWeight === "number"
										? set.draftWeight
										: typeof set.lastWeight === "number"
											? set.lastWeight
											: set.targetWeight;
								return (
									<Card
										key={setIndex}
										withBorder
										radius="md"
										p="sm"
										className={`workout-set-card${logged ? " logged-set" : ""}`}
									>
										<Group justify="space-between" mb="xs" wrap="nowrap" align="center">
											<Text fw={600} style={{ whiteSpace: "nowrap" }}>
												Set {setIndex + 1}
												{logged ? " · Logged" : ""}
											</Text>
											<form action={removeSetFromExercise}>
												<input type="hidden" name="sessionId" value={id} />
												<input type="hidden" name="exerciseIndex" value={exerciseIndex} />
												<input type="hidden" name="setIndex" value={setIndex} />
												<ConfirmButton
													type="submit"
													variant="subtle"
													color="red"
													size="sm"
													w={36}
													px={0}
													aria-label={`Delete set ${setIndex + 1}`}
													confirmMessage={`Delete set ${setIndex + 1} from ${exercise.name}?`}
													confirmLabel="Delete set"
												>
													<IconTrash size={17} />
												</ConfirmButton>
											</form>
										</Group>
										{typeof set.lastReps === "number" && (
											<Text size="xs" c="dimmed" mb="xs">
												Last: {set.lastReps} reps
												{typeof set.lastWeight === "number" ? ` · ${set.lastWeight} ${units}` : ""}
											</Text>
										)}
										<LogSetForm
											key={`${setIndex}-${reps ?? set.targetReps}-${weight ?? "none"}`}
											sessionId={id}
											exerciseIndex={exerciseIndex}
											setIndex={setIndex}
											logged={logged}
											reps={reps ?? set.targetReps}
											weight={weight}
											units={units}
											trackWeight={!isCardioExercise(exercise)}
										/>
									</Card>
								);
							})}
						</Stack>
					</ExerciseSetSyncProvider>
					<form action={addSetToExercise} className="add-set-form">
						<input type="hidden" name="sessionId" value={id} />
						<input type="hidden" name="exerciseIndex" value={exerciseIndex} />
						<Button type="submit" variant="subtle" size="sm" leftSection={<IconPlus size={15} />}>
							Add set
						</Button>
					</form>
				</Card>
			))}

			{session.exercises.length === 0 && (
				<Card withBorder radius="lg" className="empty-card">
					<Title order={3}>Add your first exercise</Title>
					<Text c="dimmed" mt="xs">
						This blank workout will be saved as you go.
					</Text>
				</Card>
			)}
			<Card withBorder radius="lg">
				<Title order={3} mb="sm">
					Add an exercise
				</Title>
				<form action={addExerciseToWorkout}>
					<input type="hidden" name="sessionId" value={id} />
					<Group align="flex-end">
						<Select
							key={`exercise-select-${session.exercises.length}`}
							name="exerciseId"
							label="Exercise"
							placeholder="Choose from your library"
							data={exercises.map((exercise) => ({ value: exercise.id, label: exercise.name }))}
							searchable
							nothingFoundMessage="No exercises found"
							required
							w={{ base: "100%", sm: 360 }}
						/>
						<Button type="submit" leftSection={<IconPlus size={16} />}>
							Add exercise
						</Button>
					</Group>
				</form>
			</Card>
		</Stack>
	);
}

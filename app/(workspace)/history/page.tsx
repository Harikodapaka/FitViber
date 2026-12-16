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
import type { ReactNode } from "react";
import {
	IconArrowRight,
	IconBarbell,
	IconCalendar,
	IconClock,
	IconRepeat,
	IconSparkles,
	IconTrophy,
} from "@tabler/icons-react";
import { getDb } from "@/lib/db";
import { getSettings, requireUserId } from "@/lib/queries";
import type { WorkoutSession } from "@/lib/models";
import { formatDuration, loggedExercises, workoutStats } from "@/lib/presentation";
import { LocalDateTime } from "@/components/local-date-time";

export default async function HistoryPage() {
	const userId = await requireUserId();
	const [db, settings] = await Promise.all([getDb(), getSettings(userId)]);
	const sessions = await db
		.collection<WorkoutSession>("sessions")
		.find({ userId, status: "completed" })
		.sort({ completedAt: -1 })
		.limit(100)
		.toArray();
	return (
		<Stack gap="lg" maw={1080} mx="auto">
			<div>
				<Group gap="xs">
					<Text c="indigo" fw={700} size="sm">
						YOUR TRAINING
					</Text>
					<IconBarbell size={17} color="var(--mantine-color-indigo-6)" />
				</Group>
				<Title order={1} mt={4}>
					Workout history
				</Title>
				<Text c="dimmed" mt="xs">
					Every session counts. Look back at the work you’ve put in.
				</Text>
			</div>
			{sessions.length ? (
				<SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
					{sessions.map((session) => {
						const stats = workoutStats(session);
						const exercises = loggedExercises(session);
						return (
							<Card
								key={session._id.toString()}
								withBorder
								radius="xl"
								className="history-card"
								h="100%"
							>
								<Stack justify="space-between" h="100%" gap="md">
									<div>
										<Group justify="space-between" align="flex-start" wrap="nowrap">
											<Group gap="sm" wrap="nowrap" align="flex-start">
												<ThemeIcon size={46} radius="md" variant="light" color="indigo">
													<IconTrophy size={24} />
												</ThemeIcon>
												<div>
													<Title order={3} size="h4">
														{session.name}
													</Title>
													<Group gap={5} mt={5} c="dimmed">
														<IconCalendar size={14} />
														<Text size="xs">
															{session.completedAt ? (
																<LocalDateTime
																	value={session.completedAt.toISOString()}
																	format="date"
																/>
															) : (
																""
															)}
														</Text>
													</Group>
												</div>
											</Group>
											<Badge variant="light" color="teal">
												Done
											</Badge>
										</Group>
										<Group gap="xs" mt="lg" wrap="wrap">
											<Stat
												icon={<IconBarbell size={15} />}
												label={`${exercises.length} exercises`}
											/>
											<Stat
												icon={<IconRepeat size={15} />}
												label={`${stats.sets} sets · ${stats.reps} reps`}
											/>
											<Stat icon={<IconClock size={15} />} label={formatDuration(stats.duration)} />
										</Group>
										<Text size="sm" c="dimmed" mt="md" lineClamp={2}>
											{exercises.map((exercise) => exercise.name).join(" · ") ||
												"No exercises logged"}
										</Text>
									</div>
									<Group justify="space-between" align="center">
										{stats.volume > 0 ? (
											<Text size="xs" fw={600} c="indigo">
												{stats.volume.toLocaleString()} {session.units ?? settings?.units ?? "kg"}{" "}
												total volume
											</Text>
										) : (
											<span />
										)}
										<Button
											component="a"
											href={`/history/${session._id.toString()}`}
											variant="light"
											rightSection={<IconArrowRight size={16} />}
										>
											View session
										</Button>
									</Group>
								</Stack>
							</Card>
						);
					})}
				</SimpleGrid>
			) : (
				<Card withBorder radius="xl" className="history-empty">
					<Stack align="center" ta="center" py="xl">
						<ThemeIcon size={64} radius="xl" variant="light" color="orange">
							<IconSparkles size={32} />
						</ThemeIcon>
						<Title order={3}>Your first workout is waiting</Title>
						<Text c="dimmed" maw={420}>
							Start from a template or begin a blank workout. Every small step adds up.
						</Text>
						<Button component="a" href="/templates" mt="xs" leftSection={<IconBarbell size={16} />}>
							Browse templates
						</Button>
					</Stack>
				</Card>
			)}
		</Stack>
	);
}

function Stat({ icon, label }: { icon: ReactNode; label: string }) {
	return (
		<Group gap={6} className="history-stat" wrap="nowrap">
			{icon}
			<Text size="xs" fw={600}>
				{label}
			</Text>
		</Group>
	);
}

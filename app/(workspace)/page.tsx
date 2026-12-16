import {
	Anchor,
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
	IconClock,
	IconPlayerPlay,
	IconPlus,
	IconTrophy,
} from "@tabler/icons-react";
import { startWorkout } from "@/actions/session";
import { getActiveSession, getSettings, getTemplates, requireUserId } from "@/lib/queries";
import { getDb } from "@/lib/db";
import type { WorkoutSession } from "@/lib/models";
import { loggedExercises } from "@/lib/presentation";
import { LocalDateTime } from "@/components/local-date-time";

export default async function DashboardPage() {
	const userId = await requireUserId();
	const [settings, templates, active] = await Promise.all([
		getSettings(userId),
		getTemplates(userId),
		getActiveSession(userId),
	]);
	const db = await getDb();
	const [recent, completedCount] = await Promise.all([
		db
			.collection<WorkoutSession>("sessions")
			.find({ userId, status: "completed" })
			.sort({ completedAt: -1 })
			.limit(3)
			.toArray(),
		db.collection<WorkoutSession>("sessions").countDocuments({ userId, status: "completed" }),
	]);
	return (
		<Stack gap="xl" maw={1080} mx="auto">
			<Group justify="space-between" align="flex-end">
				<div>
					<Group gap="xs">
						<Text c="indigo" fw={700} size="sm">
							YOUR TRAINING SPACE
						</Text>
						<IconBarbell size={17} color="var(--mantine-color-indigo-6)" />
					</Group>
					<Title order={1} mt={4}>
						Ready when you are.
					</Title>
					<Text c="dimmed" mt="xs">
						Your workouts, templates, and progress live here.
					</Text>
				</div>
				<Button component="a" href="/templates/new" leftSection={<IconPlus size={17} />}>
					New template
				</Button>
			</Group>
			{active && (
				<Card withBorder radius="xl" className="resume-card">
					<Group justify="space-between">
						<Group gap="md" wrap="nowrap">
							<ThemeIcon
								size={54}
								radius="xl"
								variant="light"
								color={active.status === "paused" ? "orange" : "indigo"}
							>
								<IconPlayerPlay size={26} />
							</ThemeIcon>
							<div>
								<Badge color={active.status === "paused" ? "orange" : "green"} variant="light">
									{active.status === "paused" ? "Paused" : "In progress"}
								</Badge>
								<Title order={3} mt="sm">
									{active.name}
								</Title>
								<Text c="dimmed" size="sm">
									{active.exercises.length} exercises · started{" "}
									<LocalDateTime value={active.startedAt.toISOString()} format="time" />
								</Text>
							</div>
						</Group>
						<Button
							component="a"
							href={`/workout/${active._id}`}
							leftSection={<IconPlayerPlay size={17} />}
						>
							{active.status === "paused" ? "Resume" : "Continue"}
						</Button>
					</Group>
				</Card>
			)}
			<SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm" maw={780} w="100%">
				<StatCard
					icon={<IconBarbell size={21} />}
					color="indigo"
					label="Templates"
					value={String(templates.length)}
					note="Your saved workouts"
				/>
				<StatCard
					icon={<IconClock size={21} />}
					color="blue"
					label="Default rest"
					value={`${settings?.defaultRestSeconds ?? 90}s`}
					note="Change it any time in settings"
				/>
				<StatCard
					icon={<IconTrophy size={21} />}
					color="teal"
					label="Completed"
					value={String(completedCount)}
					note="Workouts in your history"
				/>
			</SimpleGrid>
			<SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
				<Card withBorder radius="xl" h="100%" className="dashboard-panel">
					<Group justify="space-between" mb="md">
						<Title order={3}>Your templates</Title>
						<Anchor component="a" href="/templates" size="sm">
							See all <IconArrowRight size={14} />
						</Anchor>
					</Group>
					{templates.length ? (
						<Stack>
							{templates.slice(0, 3).map((template) => (
								<Card
									key={template._id.toString()}
									withBorder
									radius="lg"
									p="md"
									className="mini-template-card"
								>
									<Group justify="space-between">
										<div>
											<Text fw={600}>{template.name}</Text>
											<Text size="sm" c="dimmed">
												{template.exercises.length} exercises ·{" "}
												{template.exercises.reduce(
													(sum, exercise) => sum + exercise.sets.length,
													0,
												)}{" "}
												sets
											</Text>
										</div>
										<form action={startWorkout}>
											<input type="hidden" name="templateId" value={template._id.toString()} />
											<Button
												type="submit"
												variant="light"
												size="xs"
												leftSection={<IconPlayerPlay size={14} />}
											>
												Start
											</Button>
										</form>
									</Group>
								</Card>
							))}
						</Stack>
					) : (
						<EmptyState title="No templates yet" href="/templates/new" action="Create a template" />
					)}
				</Card>
				<Card withBorder radius="xl" h="100%" className="dashboard-panel">
					<Group justify="space-between" mb="md">
						<Title order={3}>Recent workouts</Title>
						<Anchor component="a" href="/history" size="sm">
							History <IconArrowRight size={14} />
						</Anchor>
					</Group>
					{recent.length ? (
						<Stack>
							{recent.map((session) => (
								<Anchor
									component="a"
									href={`/history/${session._id}`}
									key={session._id.toString()}
									className="recent-link"
								>
									<Text fw={600}>{session.name}</Text>
									<Text size="sm" c="dimmed">
										{session.completedAt ? (
											<LocalDateTime value={session.completedAt.toISOString()} format="date" />
										) : (
											""
										)}{" "}
										· {loggedExercises(session).length} exercises
									</Text>
								</Anchor>
							))}
						</Stack>
					) : (
						<Text c="dimmed" size="sm">
							Your completed workouts will show up here.
						</Text>
					)}
				</Card>
			</SimpleGrid>
			<form action={startWorkout}>
				<Button variant="default" type="submit" leftSection={<IconPlus size={16} />}>
					Start a blank workout
				</Button>
			</form>
		</Stack>
	);
}

function StatCard({
	icon,
	color,
	label,
	value,
	note,
}: {
	icon: ReactNode;
	color: "indigo" | "blue" | "teal";
	label: string;
	value: string;
	note: string;
}) {
	return (
		<Card withBorder radius="xl" className="dashboard-stat">
			<Group gap="sm" wrap="nowrap">
				<ThemeIcon size={42} radius="md" variant="light" color={color}>
					{icon}
				</ThemeIcon>
				<div>
					<Text size="xs" c="dimmed" fw={600}>
						{label}
					</Text>
					<Title order={2} mt={2}>
						{value}
					</Title>
					<Text size="xs" c="dimmed" mt={2}>
						{note}
					</Text>
				</div>
			</Group>
		</Card>
	);
}

function EmptyState({ title, href, action }: { title: string; href: string; action: string }) {
	return (
		<Stack align="flex-start" py="md">
			<Text c="dimmed">{title}</Text>
			<Button component="a" href={href} variant="light">
				{action}
			</Button>
		</Stack>
	);
}

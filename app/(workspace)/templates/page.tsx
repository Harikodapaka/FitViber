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
import { IconBarbell, IconCopy, IconPencil, IconPlayerPlay, IconPlus } from "@tabler/icons-react";
import { duplicateTemplate } from "@/actions/app";
import { startWorkout } from "@/actions/session";
import { deleteTemplate } from "@/actions/app";
import { ConfirmButton } from "@/components/confirm-button";
import { getTemplates, requireUserId } from "@/lib/queries";

export default async function TemplatesPage() {
	const userId = await requireUserId();
	const templates = await getTemplates(userId);
	return (
		<Stack gap="lg" maw={1080} mx="auto">
			<Group justify="space-between" align="flex-end">
				<div>
					<Text c="indigo" fw={700} size="sm">
						YOUR WORKOUTS
					</Text>
					<Title order={1} mt={4}>
						Templates
					</Title>
					<Text c="dimmed" mt="xs">
						Your templates belong to you. Edit or duplicate them whenever you like.
					</Text>
				</div>
				<Button component="a" href="/templates/new" leftSection={<IconPlus size={17} />}>
					New template
				</Button>
			</Group>
			{templates.length ? (
				<SimpleGrid cols={{ base: 1, md: 2, xl: 3 }}>
					{templates.map((template) => (
						<Card key={template._id.toString()} withBorder radius="xl" className="template-card">
							<Stack gap="md">
								<div>
									<Group justify="space-between" mb="xs">
										<Group gap="sm" wrap="nowrap">
											<ThemeIcon size={40} radius="md" variant="light" color="indigo">
												<IconBarbell size={21} />
											</ThemeIcon>
											<Title order={3} size="h4">
												{template.name}
											</Title>
										</Group>
										{template.starter && <Badge variant="light">Starter</Badge>}
									</Group>
									<Text size="sm" c="dimmed" lineClamp={2}>
										{template.description || "No description"}
									</Text>
									<Text size="sm" mt="md" fw={600}>
										{template.exercises.length} exercises ·{" "}
										{template.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0)}{" "}
										total sets
									</Text>
									<Stack gap={4} mt="sm">
										{template.exercises.slice(0, 5).map((exercise) => (
											<Text key={exercise.exerciseId} size="sm" c="dimmed">
												{exercise.name} <span className="muted-dot">·</span> {exercise.sets.length}{" "}
												sets
											</Text>
										))}
									</Stack>
								</div>
								<Group mt="md" gap="xs" wrap="wrap">
									<form action={startWorkout}>
										<input type="hidden" name="templateId" value={template._id.toString()} />
										<Button type="submit" leftSection={<IconPlayerPlay size={16} />}>
											Start
										</Button>
									</form>
									<Button
										component="a"
										href={`/templates/${template._id.toString()}`}
										variant="light"
										leftSection={<IconPencil size={16} />}
									>
										Edit
									</Button>
									<form action={duplicateTemplate}>
										<input type="hidden" name="id" value={template._id.toString()} />
										<Button
											type="submit"
											variant="subtle"
											aria-label={`Duplicate ${template.name}`}
										>
											<IconCopy size={17} />
										</Button>
									</form>
									<form action={deleteTemplate}>
										<input type="hidden" name="id" value={template._id.toString()} />
										<ConfirmButton
											type="submit"
											variant="subtle"
											color="red"
											aria-label={`Delete ${template.name}`}
											confirmMessage={`Delete “${template.name}”?`}
											confirmLabel="Delete template"
										>
											Delete
										</ConfirmButton>
									</form>
								</Group>
							</Stack>
						</Card>
					))}
				</SimpleGrid>
			) : (
				<Card withBorder radius="lg" className="empty-card">
					<Title order={3}>Your template list is empty</Title>
					<Text c="dimmed" mt="xs">
						Create a template for a workout you want to repeat.
					</Text>
					<Button component="a" href="/templates/new" mt="md">
						Create a template
					</Button>
				</Card>
			)}
		</Stack>
	);
}

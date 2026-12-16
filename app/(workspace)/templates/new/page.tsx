import { Text, Title } from "@mantine/core";
import { TemplateEditor } from "@/components/template-editor";
import { getExercises, getSettings, requireUserId } from "@/lib/queries";

export default async function NewTemplatePage() {
	const userId = await requireUserId();
	const [exercises, settings] = await Promise.all([getExercises(userId), getSettings(userId)]);
	return (
		<>
			<Text c="indigo" fw={700} size="sm">
				YOUR WORKOUTS
			</Text>
			<Title order={1} mt={4} mb="xs">
				Create a template
			</Title>
			<Text c="dimmed" mb="xl">
				Choose exercises and set your targets.
			</Text>
			<TemplateEditor
				exercises={exercises}
				units={settings?.units ?? "kg"}
				defaultRestSeconds={settings?.defaultRestSeconds ?? 90}
			/>
		</>
	);
}

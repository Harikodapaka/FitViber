import { notFound } from "next/navigation";
import { Text, Title } from "@mantine/core";
import { TemplateEditor } from "@/components/template-editor";
import { getExercises, getSettings, getTemplates, requireUserId } from "@/lib/queries";
import { convertWeight } from "@/lib/presentation";

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const userId = await requireUserId();
	const [templates, exercises, settings] = await Promise.all([
		getTemplates(userId),
		getExercises(userId),
		getSettings(userId),
	]);
	const template = templates.find((item) => item._id.toString() === id);
	if (!template) notFound();
	const initial = {
		name: template.name,
		description: template.description,
		exercises: template.exercises.map((exercise) => ({
			exerciseId: exercise.exerciseId,
			sets: exercise.sets.map((set) => ({
				reps: set.targetReps,
				weight: convertWeight(
					set.targetWeight,
					template.units ?? settings?.units ?? "kg",
					settings?.units ?? "kg",
				),
				restSeconds: set.restSeconds ?? settings?.defaultRestSeconds ?? 90,
			})),
		})),
	};
	return (
		<>
			<Text c="indigo" fw={700} size="sm">
				YOUR WORKOUTS
			</Text>
			<Title order={1} mt={4} mb="xs">
				Edit template
			</Title>
			<Text c="dimmed" mb="xl">
				Changes apply to future workouts. Past workouts keep their original plan.
			</Text>
			<TemplateEditor
				exercises={exercises}
				initial={initial}
				templateId={id}
				units={settings?.units ?? "kg"}
				defaultRestSeconds={settings?.defaultRestSeconds ?? 90}
			/>
		</>
	);
}

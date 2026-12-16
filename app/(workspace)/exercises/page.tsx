import { Text, Title } from "@mantine/core";
import { ExerciseLibrary } from "@/components/exercise-library";
import { getExercises, requireUserId } from "@/lib/queries";

export default async function ExercisesPage() {
	const userId = await requireUserId();
	const exercises = await getExercises(userId);
	return (
		<>
			<Text c="indigo" fw={700} size="sm">
				MOVEMENT LIBRARY
			</Text>
			<Title order={1} mt={4}>
				Exercises
			</Title>
			<Text c="dimmed" mt="xs" mb="xl">
				Browse the exercise catalog or add your own movement.
			</Text>
			<ExerciseLibrary exercises={exercises} />
		</>
	);
}

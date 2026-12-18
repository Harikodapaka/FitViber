"use client";

import { useActionState, useMemo, useState } from "react";
import {
	Accordion,
	Badge,
	Button,
	Card,
	Group,
	Pagination,
	Select,
	SimpleGrid,
	Stack,
	Text,
	ThemeIcon,
	TextInput,
	Title,
} from "@mantine/core";
import { IconBarbell, IconPlus, IconSearch } from "@tabler/icons-react";
import { createCustomExercise } from "@/actions/app";
import { initialActionState } from "@/lib/action-state";
import { FormFeedback } from "@/components/form-feedback";
import { allEquipment, equipmentLabel } from "@/lib/catalog";

type Exercise = {
	id: string;
	name: string;
	muscleGroups: string[];
	equipment: string[];
	description: string;
};

export function ExerciseLibrary({ exercises }: { exercises: Exercise[] }) {
	const [query, setQuery] = useState("");
	const [muscle, setMuscle] = useState<string | null>(null);
	const [equipment, setEquipment] = useState<string | null>(null);
	const [page, setPage] = useState(1);
	const [state, formAction, pending] = useActionState(createCustomExercise, initialActionState);
	const muscles = useMemo(
		() => [...new Set(exercises.flatMap((exercise) => exercise.muscleGroups))].sort(),
		[exercises],
	);
	const filtered = useMemo(() => {
		const term = query.trim().toLowerCase();
		return exercises.filter(
			(exercise) =>
				(!term ||
					`${exercise.name} ${exercise.muscleGroups.join(" ")} ${exercise.equipment.join(" ")}`
						.toLowerCase()
						.includes(term)) &&
				(!muscle || exercise.muscleGroups.includes(muscle)) &&
				(!equipment || exercise.equipment.includes(equipment)),
		);
	}, [exercises, query, muscle, equipment]);
	const pageSize = 24;
	const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
	const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
	return (
		<Stack gap="lg">
			<Accordion variant="separated" radius="lg">
				<Accordion.Item value="add">
					<Accordion.Control icon={<IconPlus size={18} />}>Add a custom exercise</Accordion.Control>
					<Accordion.Panel>
						<form action={formAction}>
							<SimpleGrid cols={{ base: 1, sm: 2 }}>
								<TextInput name="name" label="Exercise name" required maxLength={80} />
								<TextInput
									name="muscleGroups"
									label="Muscle groups"
									description="Comma separated"
									required
								/>
								<TextInput
									name="equipment"
									label="Equipment"
									description="Comma separated, or Bodyweight"
									required
								/>
								<TextInput name="description" label="Notes" maxLength={300} />
							</SimpleGrid>
							<FormFeedback state={state} />
							<Button type="submit" mt="md" loading={pending}>
								Add exercise
							</Button>
						</form>
					</Accordion.Panel>
				</Accordion.Item>
			</Accordion>
			<Text c="dimmed" size="sm">
				The built-in exercise library is shared by everyone. Custom exercises are visible only to
				your account.
			</Text>
			<SimpleGrid cols={{ base: 1, sm: 3 }}>
				<TextInput
					leftSection={<IconSearch size={17} />}
					value={query}
					onChange={(event) => {
						setQuery(event.currentTarget.value);
						setPage(1);
					}}
					placeholder="Search exercises"
					aria-label="Search exercises"
				/>
				<Select
					clearable
					searchable
					value={muscle}
					onChange={(value) => {
						setMuscle(value);
						setPage(1);
					}}
					placeholder="All muscle groups"
					data={muscles}
					aria-label="Filter by muscle group"
				/>
				<Select
					clearable
					searchable
					value={equipment}
					onChange={(value) => {
						setEquipment(value);
						setPage(1);
					}}
					placeholder="All equipment"
					data={allEquipment.map((item) => ({ value: item, label: equipmentLabel(item) }))}
					aria-label="Filter by equipment"
				/>
			</SimpleGrid>
			<Text size="sm" c="dimmed">
				Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1}–
				{Math.min(page * pageSize, filtered.length)} of {filtered.length} exercises
			</Text>
			<SimpleGrid cols={{ base: 1, md: 2, xl: 3 }}>
				{visible.map((exercise) => (
					<Card
						key={exercise.id}
						component="a"
						href={`/exercises/${encodeURIComponent(exercise.id)}`}
						withBorder
						radius="xl"
						className="exercise-library-card"
					>
						<Group justify="space-between" align="flex-start">
							<Group gap="sm" wrap="nowrap" align="flex-start">
								<ThemeIcon size={36} radius="md" variant="light" color="indigo">
									<IconBarbell size={19} />
								</ThemeIcon>
								<Title order={4} size="h5">
									{exercise.name}
								</Title>
							</Group>
							<Badge variant="light" color={exercise.id.startsWith("custom-") ? "indigo" : "gray"}>
								{exercise.id.startsWith("custom-") ? "Your exercise" : "Shared"}
							</Badge>
						</Group>
						<Text size="sm" c="dimmed" mt="xs">
							{exercise.description || "No notes added."}
						</Text>
						<Group gap={6} mt="md">
							{exercise.muscleGroups.map((group) => (
								<Badge key={group} variant="outline" color="gray">
									{group}
								</Badge>
							))}
						</Group>
						<Text size="xs" c="dimmed" mt="sm">
							{exercise.equipment.map(equipmentLabel).join(" · ")}
						</Text>
					</Card>
				))}
			</SimpleGrid>
			{filtered.length === 0 && (
				<Card withBorder radius="lg">
					<Text c="dimmed">
						No matching exercises. Try another search or add it as a custom exercise.
					</Text>
				</Card>
			)}
			{pageCount > 1 && (
				<Group justify="center">
					<Pagination value={page} onChange={setPage} total={pageCount} />
				</Group>
			)}
		</Stack>
	);
}

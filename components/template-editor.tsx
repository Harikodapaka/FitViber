"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch, type Control } from "react-hook-form";
import {
	Button,
	Card,
	Group,
	MultiSelect,
	NumberInput,
	Select,
	Stack,
	Text,
	TextInput,
	Textarea,
	Title,
} from "@mantine/core";
import {
	IconArrowDown,
	IconArrowLeft,
	IconArrowUp,
	IconPlus,
	IconTrash,
} from "@tabler/icons-react";
import { createTemplate, updateTemplate } from "@/actions/app";
import { ConfirmButton } from "@/components/confirm-button";
import { isCardioExercise } from "@/lib/exercise-kind";

type ExerciseOption = {
	id: string;
	name: string;
	muscleGroups: string[];
	equipment: string[];
	description: string;
};
type EditorSet = { reps: number; weight?: number; restSeconds: number };
type EditorExercise = { exerciseId: string; sets: EditorSet[] };
type FormValues = { name: string; description: string; exercises: EditorExercise[] };

export function TemplateEditor({
	exercises,
	initial,
	templateId,
	units,
	defaultRestSeconds,
}: {
	exercises: ExerciseOption[];
	initial?: FormValues;
	templateId?: string;
	units: string;
	defaultRestSeconds: number;
}) {
	const [error, setError] = useState("");
	const form = useForm<FormValues>({
		defaultValues: initial ?? { name: "", description: "", exercises: [] },
	});
	const { fields, replace, remove, move } = useFieldArray({
		control: form.control,
		name: "exercises",
	});
	const exerciseOptions = exercises.map((exercise) => ({
		value: exercise.id,
		label: exercise.name,
	}));
	const onSubmit = form.handleSubmit(async (values) => {
		setError("");
		const formData = new FormData();
		formData.set("name", values.name);
		formData.set("description", values.description ?? "");
		formData.set("exercises", JSON.stringify(values.exercises));
		try {
			if (templateId) await updateTemplate(templateId, formData);
			else await createTemplate(formData);
		} catch (cause) {
			if (cause instanceof Error && cause.message.includes("NEXT_REDIRECT")) throw cause;
			setError(cause instanceof Error ? cause.message : "Could not save this template.");
		}
	});

	return (
		<form onSubmit={onSubmit}>
			<Stack gap="lg" maw={900}>
				<Card withBorder radius="lg">
					<Stack>
						<Title order={3}>Template details</Title>
						<TextInput
							label="Name"
							placeholder="Upper body A"
							{...form.register("name", { required: "Add a name." })}
							error={form.formState.errors.name?.message}
						/>
						<Textarea
							label="Description"
							placeholder="Optional note"
							autosize
							minRows={2}
							{...form.register("description")}
						/>
					</Stack>
				</Card>
				<Stack gap="sm">
					<div>
						<Title order={2}>Exercises</Title>
						<Text size="sm" c="dimmed">
							Choose one or more exercises. Set individual targets for every set below.
						</Text>
					</div>
					<MultiSelect
						label="Selected exercises"
						placeholder="Search and choose exercises"
						data={exerciseOptions}
						searchable
						clearable
						value={fields.map((field) => field.exerciseId)}
						maxDropdownHeight={280}
						nothingFoundMessage="No exercises found"
						onChange={(selectedIds) => {
							const current = form.getValues("exercises");
							replace(
								selectedIds.map(
									(exerciseId) =>
										current.find((item) => item.exerciseId === exerciseId) ?? {
											exerciseId,
											sets: Array.from(
												{
													length: isCardioExercise(
														exercises.find((exercise) => exercise.id === exerciseId) ?? {},
													)
														? 1
														: 3,
												},
												() => ({
													reps: 8,
													restSeconds: defaultRestSeconds,
												}),
											),
										},
								),
							);
						}}
					/>
				</Stack>
				{fields.length === 0 && (
					<Card withBorder radius="lg" className="empty-card">
						<Text c="dimmed">Add at least one exercise to your template.</Text>
					</Card>
				)}
				{fields.map((field, index) => (
					<ExerciseEditor
						key={field.id}
						index={index}
						control={form.control}
						options={exerciseOptions}
						allExercises={exercises}
						units={units}
						onRemove={() => {
							remove(index);
						}}
						onMoveUp={() => move(index, index - 1)}
						onMoveDown={() => move(index, index + 1)}
						canMoveUp={index > 0}
						canMoveDown={index < fields.length - 1}
					/>
				))}
				{error && (
					<Text c="red" role="alert">
						{error}
					</Text>
				)}
				<Group justify="space-between" mt="md">
					<Button
						component="a"
						href="/templates"
						variant="default"
						leftSection={<IconArrowLeft size={16} />}
					>
						Cancel
					</Button>
					<Button
						type="submit"
						loading={form.formState.isSubmitting}
						leftSection={<IconPlus size={16} />}
					>
						{templateId ? "Save changes" : "Create template"}
					</Button>
				</Group>
			</Stack>
		</form>
	);
}

function ExerciseEditor({
	index,
	control,
	options,
	allExercises,
	units,
	onRemove,
	onMoveUp,
	onMoveDown,
	canMoveUp,
	canMoveDown,
}: {
	index: number;
	control: Control<FormValues>;
	options: { value: string; label: string }[];
	allExercises: ExerciseOption[];
	units: string;
	onRemove: () => void;
	onMoveUp: () => void;
	onMoveDown: () => void;
	canMoveUp: boolean;
	canMoveDown: boolean;
}) {
	const name = `exercises.${index}.sets` as `exercises.${number}.sets`;
	const { fields, append, remove } = useFieldArray({ control, name });
	const selectedExerciseId = `exercises.${index}.exerciseId` as const;
	const exerciseId = useWatch({ control, name: selectedExerciseId });
	const isCardio = isCardioExercise(
		allExercises.find((exercise) => exercise.id === exerciseId) ?? {},
	);
	return (
		<Card withBorder radius="lg">
			<Stack gap="md">
				<Group justify="space-between">
					<Title order={4}>Exercise {index + 1}</Title>
					<Group gap="xs">
						<Button
							type="button"
							variant="subtle"
							size="xs"
							onClick={onMoveUp}
							disabled={!canMoveUp}
							aria-label="Move exercise up"
						>
							<IconArrowUp size={16} />
						</Button>
						<Button
							type="button"
							variant="subtle"
							size="xs"
							onClick={onMoveDown}
							disabled={!canMoveDown}
							aria-label="Move exercise down"
						>
							<IconArrowDown size={16} />
						</Button>
						<ConfirmButton
							type="button"
							variant="subtle"
							color="red"
							onConfirm={onRemove}
							aria-label="Remove exercise"
							leftSection={<IconTrash size={16} />}
							confirmMessage="Remove this exercise and its sets from the template?"
							confirmLabel="Remove exercise"
						>
							Remove
						</ConfirmButton>
					</Group>
				</Group>
				<Controller
					control={control}
					name={`exercises.${index}.exerciseId`}
					render={({ field }) => (
						<Select
							label="Exercise"
							data={options}
							searchable
							value={field.value}
							onChange={(value) => field.onChange(value ?? "")}
						/>
					)}
				/>
				<Stack gap="xs">
					{fields.map((set, setIndex) => (
						<Group key={set.id} grow align="flex-end" className="template-set-row">
							<Text size="sm" fw={600} className="set-number">
								Set {setIndex + 1}
							</Text>
							<Controller
								control={control}
								name={`exercises.${index}.sets.${setIndex}.reps`}
								render={({ field }) => (
									<NumberInput
										label="Reps"
										hideControls
										min={1}
										max={100}
										value={field.value}
										onChange={(value) => field.onChange(Number(value) || 1)}
									/>
								)}
							/>
							{!isCardio && (
								<Controller
									control={control}
									name={`exercises.${index}.sets.${setIndex}.weight`}
									render={({ field }) => (
										<NumberInput
											label={`Weight (${units})`}
											hideControls
											min={0}
											decimalScale={2}
											value={field.value ?? ""}
											onChange={(value) => field.onChange(value === "" ? undefined : Number(value))}
											placeholder="Optional"
										/>
									)}
								/>
							)}
							<Controller
								control={control}
								name={`exercises.${index}.sets.${setIndex}.restSeconds`}
								render={({ field }) => (
									<NumberInput
										label="Rest (sec)"
										hideControls
										min={0}
										max={600}
										step={15}
										value={field.value}
										onChange={(value) => field.onChange(Number(value) || 0)}
									/>
								)}
							/>
							<ConfirmButton
								type="button"
								variant="subtle"
								color="red"
								aria-label={`Remove set ${setIndex + 1}`}
								onConfirm={() => remove(setIndex)}
								disabled={fields.length <= 1}
								confirmMessage={`Remove set ${setIndex + 1} from this template?`}
								confirmLabel="Remove set"
							>
								<IconTrash size={16} />
							</ConfirmButton>
						</Group>
					))}
				</Stack>
				<Group justify="flex-start">
					<Button
						type="button"
						size="xs"
						variant="light"
						leftSection={<IconPlus size={14} />}
						onClick={() => append({ reps: 8, restSeconds: fields.at(-1)?.restSeconds ?? 90 })}
					>
						Add set
					</Button>
				</Group>
			</Stack>
		</Card>
	);
}

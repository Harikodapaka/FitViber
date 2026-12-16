"use client";

import { useActionState, useContext, useState } from "react";
import { ActionIcon, Button, Group, NumberInput } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { logSet } from "@/actions/session";
import { FormFeedback } from "@/components/form-feedback";
import { ExerciseSetSyncContext } from "@/components/exercise-set-sync";
import { initialActionState } from "@/lib/action-state";
import { unlockRestTimerAudio } from "@/lib/timer-audio";

export function LogSetForm({
	sessionId,
	exerciseIndex,
	setIndex,
	logged,
	reps,
	weight,
	units,
	trackWeight = true,
}: {
	sessionId: string;
	exerciseIndex: number;
	setIndex: number;
	logged?: boolean;
	reps: number;
	weight?: number;
	units: string;
	trackWeight?: boolean;
}) {
	const [state, formAction, pending] = useActionState(logSet, initialActionState);
	const sync = useContext(ExerciseSetSyncContext);
	const [repsValue, setRepsValue] = useState<number | string>(reps);
	const [weightValue, setWeightValue] = useState<number | string>(weight ?? "");
	const receivesSyncedValues = Boolean(
		!logged && sync?.values && sync.values.sourceSetIndex !== setIndex,
	);
	const displayedReps = receivesSyncedValues ? (sync?.values?.reps ?? repsValue) : repsValue;
	const displayedWeight = receivesSyncedValues
		? (sync?.values?.weight ?? weightValue)
		: weightValue;
	const normalizedReps = typeof displayedReps === "number" ? displayedReps : Number(displayedReps);
	const normalizedWeight = displayedWeight === "" ? undefined : Number(displayedWeight);
	const changedAfterLogging = logged && (normalizedReps !== reps || normalizedWeight !== weight);
	return (
		<form action={formAction} onSubmit={unlockRestTimerAudio}>
			<input type="hidden" name="sessionId" value={sessionId} />
			<input type="hidden" name="exerciseIndex" value={exerciseIndex} />
			<input type="hidden" name="setIndex" value={setIndex} />
			<Group align="flex-end" gap="xs" wrap="nowrap">
				<NumberInput
					name="reps"
					label="Reps"
					hideControls
					min={0}
					max={100}
					w="5rem"
					styles={{ input: { width: "5rem" } }}
					value={displayedReps}
					onChange={(value) => {
						setRepsValue(value);
						sync?.setValues({ sourceSetIndex: setIndex, reps: value, weight: displayedWeight });
					}}
				/>
				{trackWeight && (
					<NumberInput
						name="weight"
						label={`Weight (${units})`}
						hideControls
						min={0}
						max={2000}
						decimalScale={2}
						styles={{ root: { flex: 1, minWidth: 0 } }}
						value={displayedWeight}
						onChange={(value) => {
							setWeightValue(value);
							sync?.setValues({ sourceSetIndex: setIndex, reps: displayedReps, weight: value });
						}}
						placeholder="None"
					/>
				)}
				{logged ? (
					<ActionIcon
						type="submit"
						loading={pending}
						variant={changedAfterLogging ? "outline" : "filled"}
						color={changedAfterLogging ? "indigo" : "teal"}
						size={36}
						aria-label={changedAfterLogging ? "Save set changes" : "Set logged"}
					>
						<IconCheck size={17} />
					</ActionIcon>
				) : (
					<Button
						type="submit"
						loading={pending}
						variant="outline"
						color="indigo"
						size="sm"
						leftSection={<IconCheck size={16} />}
					>
						Log set
					</Button>
				)}
			</Group>
			<FormFeedback state={state} />
		</form>
	);
}

import { Alert } from "@mantine/core";
import type { ActionState } from "@/lib/action-state";

export function FormFeedback({ state }: { state: ActionState }) {
	if (state.error)
		return (
			<Alert color="red" role="alert" aria-live="polite">
				{state.error}
			</Alert>
		);
	if (state.success)
		return (
			<Alert color="green" role="status" aria-live="polite">
				{state.success}
			</Alert>
		);
	return null;
}

import type { ZodError } from "zod";

export type ActionState = {
	error?: string;
	success?: string;
	values?: Record<string, string | string[]>;
};

export const initialActionState: ActionState = {};

export function validationMessage(error: ZodError) {
	const field = String(error.issues[0]?.path[0] ?? "");
	const messages: Record<string, string> = {
		defaultRestSeconds: "Enter a rest timer between 0 and 600 seconds.",
		units: "Choose kilograms or pounds.",
		equipment: "Choose at least one equipment option.",
		daysPerWeek: "Choose between 1 and 7 training days.",
		experience: "Choose your training experience.",
		name: "Enter a name to continue.",
		exercises: "Add at least one valid exercise and set.",
		age: "Enter an age between 13 and 120, or leave it blank.",
		bodyWeight: "Enter a valid body weight, or leave it blank.",
		height: "Enter a valid height, or leave it blank.",
		muscleGroups: "Enter at least one muscle group.",
	};
	return messages[field] ?? "Some information is missing or invalid. Check the form and try again.";
}

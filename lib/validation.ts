import { z } from "zod";
import { allEquipment } from "./catalog";

const equipment = z.enum(allEquipment);

const restSeconds = z.preprocess((value) => {
	if (value === "" || value == null) return 90;
	if (typeof value === "number") return value;
	const parsed = Number(
		String(value)
			.trim()
			.replace(/[^\d.-]/g, ""),
	);
	return Number.isFinite(parsed) ? parsed : 90;
}, z.number().int().min(0).max(600));

export const onboardingSchema = z.object({
	units: z.enum(["kg", "lb"]),
	defaultRestSeconds: restSeconds,
	equipment: z.array(equipment).min(1),
	daysPerWeek: z.coerce.number().int().min(1).max(7),
	experience: z.enum(["new", "some", "experienced"]),
});

export const settingsSchema = z.object({
	units: z.enum(["kg", "lb"]),
	defaultRestSeconds: restSeconds,
	age: z.preprocess(
		(value) => (value === "" || value == null ? undefined : Number(value)),
		z.number().int().min(13).max(120).optional(),
	),
	bodyWeight: z.preprocess(
		(value) => (value === "" || value == null ? undefined : Number(value)),
		z.number().positive().max(1000).optional(),
	),
	height: z.preprocess(
		(value) => (value === "" || value == null ? undefined : Number(value)),
		z.number().positive().max(300).optional(),
	),
	equipment: z.array(equipment).min(1),
	daysPerWeek: z.coerce.number().int().min(1).max(7),
	experience: z.enum(["new", "some", "experienced"]),
});

export const templateSchema = z.object({
	name: z.string().trim().min(1).max(80),
	description: z.string().trim().max(300).default(""),
	exercises: z
		.array(
			z.object({
				exerciseId: z.string().min(1),
				sets: z
					.array(
						z.object({
							reps: z.coerce.number().int().min(1).max(100),
							weight: z.preprocess(
								(value) => (value === "" || value == null ? undefined : Number(value)),
								z.number().min(0).max(2000).optional(),
							),
							restSeconds: z.coerce.number().int().min(0).max(600),
						}),
					)
					.min(1)
					.max(20),
			}),
		)
		.min(1)
		.max(30),
});

export const logSetSchema = z.object({
	sessionId: z.string().min(1),
	exerciseIndex: z.coerce.number().int().min(0),
	setIndex: z.coerce.number().int().min(0),
	reps: z.coerce.number().int().min(0).max(100),
	weight: z.coerce.number().min(0).max(2000),
});

export const customExerciseSchema = z.object({
	name: z.string().trim().min(1).max(80),
	muscleGroups: z.string().trim().min(1).max(120),
	equipment: z.string().trim().min(1).max(60),
	description: z.string().trim().max(300).default(""),
});

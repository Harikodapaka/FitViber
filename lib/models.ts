import type { ObjectId } from "mongodb";
import type { Equipment } from "./catalog";

export type Units = "kg" | "lb";
export type Experience = "new" | "some" | "experienced";

export type UserSettings = {
	_id: ObjectId;
	userId: string;
	onboardingComplete: boolean;
	units: Units;
	defaultRestSeconds: number;
	age?: number;
	bodyWeight?: number;
	bodyWeightUnits?: Units;
	height?: number;
	experience?: Experience;
	daysPerWeek?: number;
	equipment?: Equipment[];
	createdAt: Date;
	updatedAt: Date;
};

export type SetPlan = {
	targetReps: number;
	targetWeight?: number;
	restSeconds: number;
};

export type TemplateExercise = {
	exerciseId: string;
	name: string;
	muscleGroups: string[];
	equipment: string[];
	description: string;
	sets: SetPlan[];
};

export type WorkoutTemplate = {
	_id: ObjectId;
	userId: string;
	name: string;
	units?: Units;
	description: string;
	starter: boolean;
	exercises: TemplateExercise[];
	createdAt: Date;
	updatedAt: Date;
};

export type LoggedSet = SetPlan & {
	lastReps?: number;
	lastWeight?: number;
	draftReps?: number;
	draftWeight?: number;
	actualReps?: number;
	actualWeight?: number;
	completedAt?: Date;
};

export type SessionExercise = Omit<TemplateExercise, "sets"> & { sets: LoggedSet[] };

export type WorkoutSession = {
	_id: ObjectId;
	userId: string;
	templateId?: string;
	templateName?: string;
	name: string;
	units?: Units;
	status: "active" | "paused" | "completed";
	exercises: SessionExercise[];
	startedAt: Date;
	pausedAt?: Date;
	pausedDurationMs: number;
	restTimerEndsAt?: Date;
	pausedRestSeconds?: number;
	completedAt?: Date;
	createdAt: Date;
};

export type ExerciseHistoryItem = {
	id: string;
	name: string;
	date: string;
	units: string;
	sets: { reps: number; weight?: number }[];
};

export type CustomExercise = {
	_id: ObjectId;
	userId: string;
	id: string;
	name: string;
	muscleGroups: string[];
	equipment: string[];
	description: string;
	createdAt: Date;
};

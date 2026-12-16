"use client";

import { createContext, useState, type ReactNode } from "react";

export type ExerciseSetValues = {
	sourceSetIndex: number;
	reps: number | string;
	weight: number | string;
};

type ExerciseSetSyncContextValue = {
	values: ExerciseSetValues | null;
	setValues: (values: ExerciseSetValues) => void;
};

export const ExerciseSetSyncContext = createContext<ExerciseSetSyncContextValue | null>(null);

export function ExerciseSetSyncProvider({ children }: { children: ReactNode }) {
	const [values, setValues] = useState<ExerciseSetValues | null>(null);
	return (
		<ExerciseSetSyncContext.Provider value={{ values, setValues }}>
			{children}
		</ExerciseSetSyncContext.Provider>
	);
}

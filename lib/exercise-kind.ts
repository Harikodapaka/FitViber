const cardioEquipment = new Set([
	"treadmill",
	"stair-climber",
	"rowing-machine",
	"stationary-bike",
	"outdoor",
	"elliptical",
	"ski-erg",
	"assault-bike",
	"jump-rope",
	"sled",
	"battle-ropes",
]);

export function isCardioExercise(exercise: {
	id?: string;
	name?: string;
	equipment?: string[];
	muscleGroups?: string[];
}) {
	if (exercise.equipment?.some((item) => cardioEquipment.has(item))) return true;
	return (
		exercise.muscleGroups?.includes("Cardio") === true &&
		exercise.muscleGroups.includes("Conditioning") &&
		/\b(burpee|jumping jack|high knees|box jump|box step-up)\b/i.test(
			`${exercise.id ?? ""} ${exercise.name ?? ""}`,
		)
	);
}

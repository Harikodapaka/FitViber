"use client";

import { useActionState } from "react";
import {
	Button,
	Card,
	Checkbox,
	Group,
	NumberInput,
	Select,
	SimpleGrid,
	Stack,
	Text,
} from "@mantine/core";
import { saveOnboarding } from "@/actions/app";
import { initialActionState } from "@/lib/action-state";
import { allEquipment, equipmentLabel } from "@/lib/catalog";
import { FormFeedback } from "@/components/form-feedback";

type OnboardingSettings = {
	units: "kg" | "lb";
	daysPerWeek: number;
	experience: "new" | "some" | "experienced";
	defaultRestSeconds: number;
	equipment: string[];
};

export function OnboardingForm({ settings }: { settings: OnboardingSettings | null }) {
	const [state, formAction, pending] = useActionState(saveOnboarding, initialActionState);
	return (
		<Card withBorder radius="lg" p={{ base: "md", sm: "xl" }}>
			<form action={formAction}>
				<Stack gap="lg">
					<Group grow align="flex-start">
						<Select
							name="units"
							label="Weight unit"
							defaultValue={settings?.units ?? "kg"}
							data={[
								{ value: "kg", label: "Kilograms (kg)" },
								{ value: "lb", label: "Pounds (lb)" },
							]}
						/>
						<Select
							name="daysPerWeek"
							label="Days you usually train"
							defaultValue={String(settings?.daysPerWeek ?? 3)}
							data={Array.from({ length: 7 }, (_, i) => ({
								value: String(i + 1),
								label: `${i + 1} ${i === 0 ? "day" : "days"}`,
							}))}
						/>
					</Group>
					<Select
						name="experience"
						label="Training experience"
						defaultValue={settings?.experience ?? "new"}
						data={[
							{ value: "new", label: "New to tracking" },
							{ value: "some", label: "Some experience" },
							{ value: "experienced", label: "Experienced" },
						]}
					/>
					<NumberInput
						name="defaultRestSeconds"
						label="Default rest timer (seconds)"
						description="You can change the timer during a workout."
						hideControls
						min={0}
						max={600}
						step={15}
						defaultValue={settings?.defaultRestSeconds ?? 90}
					/>
					<div>
						<Text fw={600} size="sm" mb="xs">
							Equipment you can use
						</Text>
						<Text size="xs" c="dimmed" mb="sm">
							Bodyweight movements are included in every library.
						</Text>
						<SimpleGrid cols={{ base: 2, sm: 3 }}>
							{allEquipment.map((item) => (
								<Checkbox
									key={item}
									name="equipment"
									value={item}
									label={equipmentLabel(item)}
									defaultChecked={settings?.equipment?.includes(item) ?? item === "bodyweight"}
								/>
							))}
						</SimpleGrid>
					</div>
					<FormFeedback state={state} />
					<Button type="submit" size="md" loading={pending}>
						Create my training space
					</Button>
				</Stack>
			</form>
		</Card>
	);
}

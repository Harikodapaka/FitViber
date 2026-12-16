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
import { saveSettings } from "@/actions/app";
import { initialActionState } from "@/lib/action-state";
import { allEquipment, equipmentLabel } from "@/lib/catalog";
import { FormFeedback } from "@/components/form-feedback";

type Settings = {
	units: "kg" | "lb";
	defaultRestSeconds: number;
	age?: number;
	bodyWeight?: number;
	height?: number;
	daysPerWeek: number;
	experience: "new" | "some" | "experienced";
	equipment: string[];
};

export function SettingsForm({ settings }: { settings: Settings | null }) {
	const [state, formAction, pending] = useActionState(saveSettings, initialActionState);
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
						<NumberInput
							name="defaultRestSeconds"
							label="Default rest timer (seconds)"
							hideControls
							min={0}
							max={600}
							step={15}
							defaultValue={settings?.defaultRestSeconds ?? 90}
						/>
					</Group>
					<SimpleGrid cols={{ base: 1, sm: 3 }}>
						<NumberInput
							name="age"
							label="Age"
							hideControls
							min={13}
							max={120}
							defaultValue={settings?.age}
							placeholder="Optional"
						/>
						<NumberInput
							name="bodyWeight"
							label={`Body weight (${settings?.units ?? "kg"})`}
							description="Uses your selected weight unit."
							hideControls
							min={0}
							decimalScale={1}
							defaultValue={settings?.bodyWeight}
							placeholder="Optional"
						/>
						<NumberInput
							name="height"
							label="Height (cm)"
							hideControls
							min={0}
							decimalScale={1}
							defaultValue={settings?.height}
							placeholder="Optional"
						/>
					</SimpleGrid>
					<Select
						name="daysPerWeek"
						label="Typical training days per week"
						defaultValue={String(settings?.daysPerWeek ?? 3)}
						data={Array.from({ length: 7 }, (_, i) => ({
							value: String(i + 1),
							label: `${i + 1} ${i === 0 ? "day" : "days"}`,
						}))}
					/>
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
					<div>
						<Text fw={600} size="sm" mb="xs">
							Available equipment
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
					<Group justify="flex-end">
						<Button type="submit" loading={pending}>
							Save settings
						</Button>
					</Group>
				</Stack>
			</form>
		</Card>
	);
}

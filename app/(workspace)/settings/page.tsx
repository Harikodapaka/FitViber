import { Stack, Text, Title } from "@mantine/core";
import { SettingsForm } from "@/components/settings-form";
import { getSettings, requireUserId } from "@/lib/queries";

export default async function SettingsPage() {
	const userId = await requireUserId();
	const settings = await getSettings(userId);
	const formSettings = settings
		? {
				units: settings.units,
				defaultRestSeconds: settings.defaultRestSeconds,
				age: settings.age,
				bodyWeight: settings.bodyWeight,
				height: settings.height,
				daysPerWeek: settings.daysPerWeek ?? 3,
				experience: settings.experience ?? "new",
				equipment: settings.equipment ?? ["bodyweight"],
			}
		: null;
	return (
		<Stack gap="lg" maw={760}>
			<div>
				<Text c="indigo" fw={700} size="sm">
					PREFERENCES
				</Text>
				<Title order={1} mt={4}>
					Settings
				</Title>
				<Text c="dimmed" mt="xs">
					Personal details are optional and only used to keep your own profile.
				</Text>
			</div>
			<SettingsForm settings={formSettings} />
		</Stack>
	);
}

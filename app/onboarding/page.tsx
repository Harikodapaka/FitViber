import { redirect } from "next/navigation";
import { Text, Title } from "@mantine/core";
import { OnboardingForm } from "@/components/onboarding-form";
import { getSettings, requireUserId } from "@/lib/queries";

export default async function OnboardingPage() {
	const userId = await requireUserId();
	const settings = await getSettings(userId);
	if (settings?.onboardingComplete) redirect("/");
	const formSettings = settings
		? {
				units: settings.units,
				daysPerWeek: settings.daysPerWeek ?? 3,
				experience: settings.experience ?? "new",
				defaultRestSeconds: settings.defaultRestSeconds,
				equipment: settings.equipment ?? ["bodyweight"],
			}
		: null;
	return (
		<main className="onboarding-page">
			<div className="onboarding-wrap">
				<Text c="indigo" fw={700} size="sm" tt="uppercase">
					A setup that’s yours
				</Text>
				<Title order={1} mt="xs">
					Let’s set up your training space.
				</Title>
				<Text c="dimmed" mt="xs" mb="xl">
					We’ll create personal starter templates from your schedule and available equipment. You
					can change them any time.
				</Text>
				<OnboardingForm settings={formSettings} />
			</div>
		</main>
	);
}

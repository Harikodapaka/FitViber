import { redirect } from "next/navigation";
import { WorkspaceShell } from "@/components/workspace-shell";
import { getSettings, requireUserId } from "@/lib/queries";
import { auth } from "@/auth";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
	const userId = await requireUserId();
	const settings = await getSettings(userId);
	if (!settings?.onboardingComplete) redirect("/onboarding");
	const session = await auth();
	return (
		<WorkspaceShell
			userName={session?.user?.name ?? session?.user?.email ?? "Account"}
			userEmail={session?.user?.email ?? undefined}
			userImage={session?.user?.image}
		>
			{children}
		</WorkspaceShell>
	);
}

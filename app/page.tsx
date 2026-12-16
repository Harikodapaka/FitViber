import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
	const session = await auth();
	if (!session?.user) redirect("/auth/login");

	return (
		<main className="shell-page">
			<section className="shell-card">
				<p className="eyebrow">FitViber</p>
				<h1>Your new space starts here.</h1>
				<p>You’re signed in. This is a clean shell ready for what comes next.</p>
				<p className="account-label">{session.user.email}</p>
				<form action={async () => { "use server"; await signOut({ redirectTo: "/auth/login" }); }}>
					<button className="secondary-button" type="submit">Sign out</button>
				</form>
			</section>
		</main>
	);
}

import { Suspense } from "react";
import LoginForm from "@/components/forms/loginForm";
import Image from "next/image";
import ErrorText from "./errorText";

export default function LogIn() {
	return (
		<main className="shell-page">
			<div className="shell-card login-card">
				<Image
					src="/images/logo.svg"
					alt="fit viber logo"
					width={200}
					height={200}
					priority
				/>
				<h1>
					Welcome to FitViber
				</h1>
				<p>Sign in to continue.</p>
				<div className="login-actions">
					<Suspense>
						<ErrorText />
					</Suspense>
					<LoginForm />
				</div>
			</div>
		</main>
	);
}

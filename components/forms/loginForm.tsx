import { logIn } from "@/actions/login";
import Image from "next/image";

function GoogleButton() {
	return (
		<button
			aria-label="Sign in with Google"
			className="google-button"
			type="submit"
		>
			<div className="google-icon">
				<Image
					src="/images/google.svg"
					alt="Google logo"
					width={24}
					height={24}
				/>
			</div>
			<span>
				Sign in with Google
			</span>
		</button>
	);
}

export default function LoginForm() {
	return (
		<form action={logIn}>
			<div>
				<GoogleButton />
			</div>
		</form>
	);
}

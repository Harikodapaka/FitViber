"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { Alert } from "@mantine/core";

const ErrorText: React.FC = () => {
	const searchParams = useSearchParams();
	const urlError = searchParams.get("error");
	return urlError ? (
		<Alert color="red" role="alert">
			Google sign-in could not be completed. Please try again.
		</Alert>
	) : null;
};

export default ErrorText;

"use client";

import { Alert, Button, Group, Stack, Text, Title } from "@mantine/core";

export function ErrorState({
	reset,
	workspace = false,
}: {
	reset: () => void;
	workspace?: boolean;
}) {
	return (
		<Stack align="flex-start" maw={560} mx="auto" py="xl">
			<Alert color="red" title="We couldn’t finish that request" role="alert">
				Your information is safe. Try again, or return to the home page.
			</Alert>
			<Title order={2}>Something went wrong</Title>
			<Text c="dimmed">
				The page hit an unexpected problem. You can retry without losing saved workouts.
			</Text>
			<Group>
				<Button onClick={reset}>Try again</Button>
				<Button component="a" href="/" variant="default">
					{workspace ? "Home" : "Return home"}
				</Button>
			</Group>
		</Stack>
	);
}

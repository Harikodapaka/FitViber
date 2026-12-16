"use client";

import { useRef, useState, type MouseEvent } from "react";
import { Button, Group, Modal, Text, type ButtonProps } from "@mantine/core";

type ConfirmButtonProps = ButtonProps & {
	confirmMessage: string;
	confirmLabel?: string;
	type?: "button" | "submit";
	onConfirm?: () => void;
};

export function ConfirmButton({
	confirmMessage,
	confirmLabel = "Confirm",
	type = "button",
	onConfirm,
	...props
}: ConfirmButtonProps) {
	const [opened, setOpened] = useState(false);
	const formRef = useRef<HTMLFormElement | null>(null);

	function handleClick(event: MouseEvent<HTMLButtonElement>) {
		if (type === "submit") {
			event.preventDefault();
			formRef.current = event.currentTarget.form;
		}
		setOpened(true);
	}

	function confirm() {
		setOpened(false);
		if (type === "submit") formRef.current?.requestSubmit();
		else onConfirm?.();
	}

	return (
		<>
			<Button {...props} type="button" onClick={handleClick} />
			<Modal
				opened={opened}
				onClose={() => setOpened(false)}
				title="Confirm action"
				centered
				size="sm"
			>
				<Text>{confirmMessage}</Text>
				<Group justify="flex-end" mt="lg">
					<Button variant="default" onClick={() => setOpened(false)}>
						Cancel
					</Button>
					<Button color={props.color ?? "red"} onClick={confirm}>
						{confirmLabel}
					</Button>
				</Group>
			</Modal>
		</>
	);
}

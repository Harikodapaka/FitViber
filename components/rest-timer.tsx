"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Button, Drawer, Group, Paper, Text, Title } from "@mantine/core";
import { IconBellRinging, IconPlayerSkipForward } from "@tabler/icons-react";
import { adjustRestTimer, skipRestTimer } from "@/actions/session";

export function RestTimer({
	sessionId,
	endsAt,
	pausedSeconds,
}: {
	sessionId: string;
	endsAt?: string;
	pausedSeconds?: number;
}) {
	const [remaining, setRemaining] = useState<number | null>(null);
	const [opened, setOpened] = useState(false);
	const [finishedFor, setFinishedFor] = useState<string | null>(null);
	const playedFor = useRef<string | null>(null);
	const finished = Boolean(endsAt && finishedFor === endsAt);
	const seconds = pausedSeconds ?? remaining ?? 0;
	const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

	useEffect(() => {
		if (pausedSeconds !== undefined) {
			const timeout = window.setTimeout(() => setOpened(true), 0);
			return () => window.clearTimeout(timeout);
		}
		if (!endsAt) return;

		let interval: number | undefined;
		const update = () => {
			const next = Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 1000));
			setRemaining(next);
			if (next === 0 && playedFor.current !== endsAt) {
				playedFor.current = endsAt;
				setFinishedFor(endsAt);
				setOpened(true);
				playTimerSound();
			}
		};
		const timeout = window.setTimeout(() => {
			setOpened(true);
			update();
			interval = window.setInterval(update, 1000);
		}, 0);
		return () => {
			window.clearTimeout(timeout);
			if (interval !== undefined) window.clearInterval(interval);
		};
	}, [endsAt, pausedSeconds]);

	return (
		<>
			<Paper p="sm" radius="lg" className="timer-panel">
				<Group justify="space-between">
					<div>
						<Text size="xs" fw={700} tt="uppercase" c="dimmed">
							Rest timer
						</Text>
						<Text fw={600}>
							{endsAt
								? `Time remaining · ${clock}`
								: pausedSeconds
									? `Paused · ${clock}`
									: "No active rest timer"}
						</Text>
					</div>
					<Button variant="light" onClick={() => setOpened(true)}>
						Open timer
					</Button>
				</Group>
			</Paper>
			<Drawer
				opened={opened}
				onClose={() => setOpened(false)}
				title="Rest timer"
				position="bottom"
				size="min(420px, 72vh)"
				padding="lg"
			>
				<div className="rest-timer-drawer">
					<Text size="sm" c="dimmed">
						{pausedSeconds !== undefined
							? "Timer paused with your workout."
							: "Take your rest, then get ready for your next set."}
					</Text>
					<Title order={1} ta="center" my="lg" className="timer-clock">
						{pausedSeconds !== undefined || endsAt
							? remaining === null && pausedSeconds === undefined
								? "--:--"
								: clock
							: "--:--"}
					</Title>
					{finished && (
						<Alert icon={<IconBellRinging size={18} />} color="teal" title="Rest complete" mb="md">
							Your rest is over. Start your next set when you’re ready.
						</Alert>
					)}
					<Group justify="center" gap="sm" wrap="wrap">
						<TimerAction
							sessionId={sessionId}
							delta={-15}
							label="−15 sec"
							disabled={seconds <= 0 || pausedSeconds !== undefined}
						/>
						<TimerAction
							sessionId={sessionId}
							delta={15}
							label="+15 sec"
							disabled={pausedSeconds !== undefined}
						/>
						<form action={skipRestTimer}>
							<input type="hidden" name="sessionId" value={sessionId} />
							<Button
								type="submit"
								variant="light"
								rightSection={<IconPlayerSkipForward size={15} />}
							>
								Skip rest
							</Button>
						</form>
						{finished && <Button onClick={() => setOpened(false)}>Start next set</Button>}
					</Group>
				</div>
			</Drawer>
		</>
	);
}

function TimerAction({
	sessionId,
	delta,
	label,
	disabled,
}: {
	sessionId: string;
	delta: number;
	label: string;
	disabled?: boolean;
}) {
	return (
		<form action={adjustRestTimer}>
			<input type="hidden" name="sessionId" value={sessionId} />
			<input type="hidden" name="delta" value={delta} />
			<Button type="submit" variant="default" disabled={disabled}>
				{label}
			</Button>
		</form>
	);
}

function playTimerSound() {
	try {
		const audio = new window.AudioContext();
		void audio.resume();
		for (let index = 0; index < 3; index++) {
			const oscillator = audio.createOscillator();
			const gain = audio.createGain();
			const start = audio.currentTime + index * 0.22;
			oscillator.frequency.value = 880;
			gain.gain.setValueAtTime(0.0001, start);
			gain.gain.exponentialRampToValueAtTime(0.15, start + 0.02);
			gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
			oscillator.connect(gain);
			gain.connect(audio.destination);
			oscillator.start(start);
			oscillator.stop(start + 0.17);
		}
		window.setTimeout(() => void audio.close(), 1000);
	} catch {
		// The visible completion alert still works when the browser blocks audio.
	}
}

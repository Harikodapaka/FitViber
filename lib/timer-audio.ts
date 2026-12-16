"use client";

let audioContext: AudioContext | null = null;

export function unlockRestTimerAudio() {
	if (typeof window === "undefined") return;
	try {
		audioContext ??= new window.AudioContext();
		if (audioContext.state !== "running") void audioContext.resume().catch(() => {});
	} catch {
		// Audio is optional; the timer's visual alert remains available.
	}
}

export function playRestTimerSound() {
	const context = audioContext;
	if (!context) return;

	const play = () => {
		for (let index = 0; index < 3; index++) {
			const oscillator = context.createOscillator();
			const gain = context.createGain();
			const start = context.currentTime + index * 0.24;
			oscillator.type = "sine";
			oscillator.frequency.value = 880;
			gain.gain.setValueAtTime(0.0001, start);
			gain.gain.exponentialRampToValueAtTime(0.2, start + 0.025);
			gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
			oscillator.connect(gain);
			gain.connect(context.destination);
			oscillator.start(start);
			oscillator.stop(start + 0.2);
		}
	};

	if (context.state === "running") play();
	else
		void context
			.resume()
			.then(() => {
				if (context.state === "running") play();
			})
			.catch(() => {});
}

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
		try {
			navigator.vibrate?.([250, 120, 250, 120, 500]);
		} catch {
			// Haptics are not available in every browser.
		}
		const master = context.createGain();
		master.gain.value = 0.9;
		master.connect(context.destination);
		for (let burst = 0; burst < 4; burst++) {
			const start = context.currentTime + burst * 0.68;
			for (const frequency of [880, 1174]) {
				const oscillator = context.createOscillator();
				const gain = context.createGain();
				oscillator.type = "triangle";
				oscillator.frequency.value = frequency;
				gain.gain.setValueAtTime(0.0001, start);
				gain.gain.exponentialRampToValueAtTime(0.34, start + 0.025);
				gain.gain.setValueAtTime(0.34, start + 0.25);
				gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
				oscillator.connect(gain);
				gain.connect(master);
				oscillator.start(start);
				oscillator.stop(start + 0.44);
			}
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

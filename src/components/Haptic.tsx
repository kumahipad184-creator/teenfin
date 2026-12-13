// Haptic — a light tap on phones that support it. Never throws.
export type HapticKind = "light" | "medium" | "heavy" | "selection" | "success" | "warning" | "error";

const VIBRATE: Record<HapticKind, number | number[]> = {
	light: 10,
	selection: 8,
	medium: 20,
	heavy: 35,
	success: [12, 50, 20],
	warning: [20, 60, 20],
	error: [24, 60, 24, 60, 24],
};

const MIN_GAP_MS = 50;
let lastAt = -Infinity;

export function haptic(kind: HapticKind = "light"): void {
	try {
		if (typeof window === "undefined" || typeof document === "undefined") return;
		if (document.visibilityState === "hidden") return;
		const now = Date.now();
		if (now - lastAt < MIN_GAP_MS) return;
		if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
		if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
		lastAt = now;
		navigator.vibrate(VIBRATE[kind]);
	} catch {
		// ignore
	}
}

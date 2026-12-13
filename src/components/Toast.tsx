import React, { useEffect, useState } from "react";
import { Toaster as Sonner, toast as sonnerToast, type ToasterProps } from "sonner";
import { cn } from "@glide/cn";
import { haptic, type HapticKind } from "./Haptic";

type ToastFn = typeof sonnerToast.success;

const felt =
	(show: ToastFn, kind: HapticKind): ToastFn =>
	(...args) => {
		haptic(kind);
		return show(...args);
	};

export const toast: typeof sonnerToast = Object.assign(
	(...args: Parameters<typeof sonnerToast>) => sonnerToast(...args),
	sonnerToast,
	{
		success: felt(sonnerToast.success, "success"),
		warning: felt(sonnerToast.warning, "warning"),
		error: felt(sonnerToast.error, "error"),
	},
);

function readScheme(): "light" | "dark" {
	if (typeof document === "undefined") return "light";
	return document.documentElement.getAttribute("data-scheme") === "dark" ? "dark" : "light";
}

export function Toaster({ className, ...props }: ToasterProps) {
	const [theme, setTheme] = useState<"light" | "dark">(readScheme);

	useEffect(() => {
		const observer = new MutationObserver(() => setTheme(readScheme()));
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme"] });
		return () => observer.disconnect();
	}, []);

	return (
		<Sonner
			data-slot="toaster"
			theme={theme}
			position="bottom-center"
			visibleToasts={3}
			className={cn("toaster group", className)}
			style={
				{
					"--border-radius": "var(--radius-xl)",
					"--normal-bg": "var(--color-primary)",
					"--normal-text": "var(--color-background)",
					"--normal-border": "transparent",
					"--success-bg": "var(--color-success)",
					"--success-text": "var(--color-background)",
					"--success-border": "transparent",
					"--error-bg": "var(--color-error)",
					"--error-text": "var(--color-background)",
					"--error-border": "transparent",
					"--warning-bg": "var(--color-warning)",
					"--warning-text": "var(--color-background)",
					"--warning-border": "transparent",
					"--info-bg": "var(--color-info)",
					"--info-text": "var(--color-background)",
					"--info-border": "transparent",
				} as React.CSSProperties
			}
			toastOptions={{
				classNames: {
					description: "!text-background/70",
					actionButton: "!bg-background !text-primary",
					cancelButton: "!bg-background/20 !text-background",
				},
			}}
			{...props}
		/>
	);
}
Toaster.displayName = "Toaster";

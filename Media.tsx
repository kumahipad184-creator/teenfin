import React, { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@glide/cn";

export type MediaRatio = "1:1" | "4:3" | "3:4" | "16:9";
export type MediaRatioInput = MediaRatio | "1/1" | "4/3" | "3/4" | "16/9";
export type MediaSize = "sm" | "md" | "lg";

const RATIO_CLASS: Record<MediaRatio, string> = {
	"1:1": "aspect-square",
	"4:3": "aspect-[4/3]",
	"3:4": "aspect-[3/4]",
	"16:9": "aspect-video",
};
const SIZE_CLASS: Record<MediaSize, string> = { sm: "size-8", md: "size-10", lg: "size-12" };
const ICON_CLASS: Record<MediaSize, string> = { sm: "[&>svg]:size-4", md: "[&>svg]:size-5", lg: "[&>svg]:size-6" };
const INITIALS_CLASS: Record<MediaSize, string> = { sm: "text-[0.625rem]", md: "text-xs", lg: "text-sm" };

const IDENTITY_CLASS = [
	"bg-identity-1-weak text-identity-1-ink",
	"bg-identity-2-weak text-identity-2-ink",
	"bg-identity-3-weak text-identity-3-ink",
	"bg-identity-4-weak text-identity-4-ink",
	"bg-identity-5-weak text-identity-5-ink",
	"bg-identity-6-weak text-identity-6-ink",
	"bg-identity-7-weak text-identity-7-ink",
	"bg-identity-8-weak text-identity-8-ink",
];

function toInitials(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return "";
	const first = words[0] ?? "";
	if (words.length === 1 && first.length <= 2) return first.toUpperCase();
	const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
	return ((first[0] ?? "") + last).toUpperCase();
}

function identityIndex(key: string): number {
	let h = 5381;
	for (let i = 0; i < key.length; i++) h = ((h << 5) + h + key.charCodeAt(i)) | 0;
	return Math.abs(h) % IDENTITY_CLASS.length;
}

export interface MediaProps {
	image?: string;
	alt?: string;
	icon?: React.ReactNode;
	initials?: string;
	size?: MediaSize;
	ratio?: MediaRatioInput;
	shape?: "square" | "circle";
	className?: string;
}

export function Media({ image, alt, icon, initials, size = "md", ratio, shape = "square", className }: MediaProps) {
	const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
	const ratioNorm = ratio ? (ratio.replace("/", ":") as MediaRatio) : undefined;
	const src = image;
	const showImage = Boolean(src) && failedSrc !== src;
	const initialsText = initials ? toInitials(initials) : "";
	const showInitials = !showImage && initialsText.length > 0;

	return (
		<div
			data-slot="media"
			className={cn(
				"shrink-0 overflow-hidden",
				showInitials ? IDENTITY_CLASS[identityIndex(initials ?? "")] : "bg-inset",
				ratioNorm
					? cn("w-full", RATIO_CLASS[ratioNorm])
					: cn(SIZE_CLASS[size], shape === "circle" ? "rounded-full" : "rounded-md"),
				className,
			)}
		>
			{showImage ? (
				<img src={src} alt={alt ?? ""} loading="lazy" onError={() => setFailedSrc(src)} className="size-full object-cover" />
			) : showInitials ? (
				<div className={cn("flex size-full items-center justify-center font-semibold", ratioNorm ? "text-base" : INITIALS_CLASS[size])}>
					{initialsText}
				</div>
			) : (
				<div
					aria-hidden="true"
					className={cn("flex size-full items-center justify-center text-tertiary", ratioNorm ? "[&>svg]:size-8" : ICON_CLASS[size])}
				>
					{icon ?? <ImageIcon />}
				</div>
			)}
		</div>
	);
}

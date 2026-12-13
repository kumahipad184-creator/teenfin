import React from "react";
import {
	Coins, Wallet, PiggyBank, Landmark, TrendingUp, Shield, Footprints, ListChecks, Target, PencilRuler, Flame, Star, Zap, BookOpen, Award, PieChart,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "../components/Toast";
import type { NewAchievement } from "./api";
import type { Lang } from "./i18n";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
	coins: Coins,
	wallet: Wallet,
	"piggy-bank": PiggyBank,
	landmark: Landmark,
	"trending-up": TrendingUp,
	shield: Shield,
	footprints: Footprints,
	"list-checks": ListChecks,
	target: Target,
	"pencil-ruler": PencilRuler,
	flame: Flame,
	star: Star,
	zap: Zap,
	book: BookOpen,
	"pie-chart": PieChart,
};

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
	return (
		<Link to="/" className="flex shrink-0 items-center" aria-label="TeenFin">
			<img src="/logo.png" alt="TeenFin" className={`${size === "lg" ? "h-16" : "h-12"} w-auto select-none`} draggable={false} />
		</Link>
	);
}

export function Icon({ name, className }: { name: string; className?: string }) {
	const C = ICONS[name] ?? Award;
	return <C className={className} />;
}

export function ModuleBadge({ icon, size = "md" }: { position?: number; icon: string; size?: "sm" | "md" | "lg" }) {
	const tone = "bg-accent-soft text-accent-ink";
	const dims = size === "lg" ? "size-14 rounded-2xl" : size === "sm" ? "size-9 rounded-lg" : "size-11 rounded-xl";
	const ic = size === "lg" ? "size-7" : size === "sm" ? "size-4" : "size-5";
	return (
		<div className={`flex shrink-0 items-center justify-center ${dims} ${tone}`}>
			<Icon name={icon} className={ic} />
		</div>
	);
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
	const v = Math.max(0, Math.min(100, value));
	return (
		<div
			className={`h-2 w-full overflow-hidden rounded-full bg-inset ${className}`}
			role="progressbar"
			aria-valuenow={Math.round(v)}
			aria-valuemin={0}
			aria-valuemax={100}
		>
			<div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${v}%` }} />
		</div>
	);
}

export function Skeleton({ className = "" }: { className?: string }) {
	return <div className={`animate-pulse rounded-xl bg-inset ${className}`} />;
}

export function rewardToast(xp: number, achievements: NewAchievement[], lang: Lang) {
	if (xp > 0) toast.success(`+${xp} XP`);
	for (const a of achievements ?? []) {
		toast.success(`${lang === "ru" ? "Новое достижение" : "New achievement"}: ${lang === "ru" ? a.title_ru : a.title_en}`);
	}
}

/** Scrolls the page area (the part between the header and the bottom menu). */
export function scrollPageTop(smooth = false) {
	const el = document.getElementById("app-scroll");
	if (el) el.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
	else window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
}

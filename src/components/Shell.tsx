import React from "react";
import { NavLink, Link } from "react-router-dom";
import { Home, GraduationCap, Trophy, User, Flame, Globe, ArrowUpRight } from "lucide-react";
import { ProfileMenu } from "./ProfileMenu";
import { Assistant } from "./Assistant";
import { useI18n, type Lang } from "../lib/i18n";
import type { Stats, NextLesson } from "../lib/api";
import { Logo } from "../lib/ui";

function LangSwitch({ onChange }: { onChange: (l: Lang) => void }) {
	const { lang } = useI18n();
	const other: Lang = lang === "ru" ? "en" : "ru";
	return (
		<button
			type="button"
			onClick={() => onChange(other)}
			className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-secondary transition-colors hover:bg-inset hover:text-primary"
			aria-label={lang === "ru" ? "Switch to English" : "Переключить на русский"}
		>
			<Globe className="size-4" />
			{lang.toUpperCase()}
		</button>
	);
}

export function Shell({
	stats,
	next,
	onLang,
	children,
}: {
	stats?: Stats;
	next?: NextLesson;
	onLang: (l: Lang) => void;
	children: React.ReactNode;
}) {
	const { t } = useI18n();
	const items = [
		{ to: "/", label: t("nav_home"), icon: Home, end: true },
		{ to: "/academy", label: t("nav_academy"), icon: GraduationCap, end: false },
		{ to: "/achievements", label: t("nav_achievements"), icon: Trophy, end: false },
		{ to: "/profile", label: t("nav_profile"), icon: User, end: false },
	];
	const cta = next ? (next.read ? `/lesson/${next.id}/quiz` : `/lesson/${next.id}`) : "/academy";

	return (
		<div className="min-h-dvh bg-background text-primary">
			<header className="fixed inset-x-0 top-0 z-40 border-b border-border-weak bg-background [transform:translateZ(0)] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-[100vh] before:bg-background">
				<div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-[4.5rem] md:px-8">
					<Logo />
					<nav className="hidden items-center gap-1 md:flex">
						{items.map((it) => (
							<NavLink
								key={it.to}
								to={it.to}
								end={it.end}
								className={({ isActive }) =>
									`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${isActive ? "text-accent-ink" : "text-secondary hover:text-primary"}`
								}
							>
								{it.label}
							</NavLink>
						))}
					</nav>
					<div className="flex items-center gap-2 md:gap-3">
						{stats && (
							<span className="hidden items-center gap-1 text-sm font-semibold text-warning-ink sm:flex" title={t("streak")}>
								<Flame className="size-4" />
								{stats.streak}
							</span>
						)}
						<LangSwitch onChange={onLang} />
						<ProfileMenu />
						<Link
							to={cta}
							className="hidden items-center gap-2 rounded-[var(--radius-btn)] bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition-opacity hover:opacity-90 lg:inline-flex"
						>
							{stats && stats.lessons_completed > 0 ? t("continue_learning") : t("start_learning")}
							<ArrowUpRight className="size-4" />
						</Link>
					</div>
				</div>
			</header>
			<div aria-hidden className="h-16 md:h-[4.5rem]" />

			<main className="min-w-0 pb-24 md:pb-12">{children}</main>

			<Assistant />

			<nav className="fixed inset-x-0 bottom-0 z-40 [transform:translateZ(0)] grid grid-cols-4 border-t border-border-weak bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
				{items.map((it) => (
					<NavLink
						key={it.to}
						to={it.to}
						end={it.end}
						className={({ isActive }) =>
							`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? "text-accent-ink" : "text-tertiary"}`
						}
					>
						<it.icon className="size-5" />
						{it.label}
					</NavLink>
				))}
			</nav>
		</div>
	);
}

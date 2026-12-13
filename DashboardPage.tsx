import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, MapPin, ShieldCheck, Sparkles, Flame, ListChecks, PencilRuler, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "../lib/i18n";
import { useProfile, useAcademy, useAchievements } from "../lib/api";
import { ProgressBar, Skeleton, Icon } from "../lib/ui";
import { HeroArt } from "../components/HeroArt";
import { ModuleCard } from "../components/ModuleCard";

type Activity = { id: string; source: string; amount: number; created_at: string; title_ru: string | null; title_en: string | null };

export default function DashboardPage() {
	const { t, pick, num, date } = useI18n();
	const { data } = useProfile();
	const { data: modules } = useAcademy();
	const { data: achievements } = useAchievements();
	const { data: activity } = useQuery<Activity[]>({
		queryKey: ["activity"],
		queryFn: () => fetch("/app-api/activity").then((r) => r.json()),
	});

	const s = data?.stats;
	const user = data?.user;
	const next = data?.next;
	const levelPct = s && s.nextLevelAt ? ((s.xp - s.levelStart) / (s.nextLevelAt - s.levelStart)) * 100 : 100;
	const earned = (achievements ?? []).filter((a) => a.earned_at);
	const cta = next ? (next.read ? `/lesson/${next.id}/quiz` : `/lesson/${next.id}`) : "/academy";
	const name = user?.display_name || user?.email?.split("@")[0];

	const features = [
		{ icon: BookOpen, text: t("feat_lessons") },
		{ icon: MapPin, text: t("feat_kz") },
		{ icon: ShieldCheck, text: t("feat_real") },
		{ icon: Sparkles, text: t("feat_age") },
	];

	return (
		<div>
			<section className="overflow-hidden bg-gradient-to-br from-background via-background to-hero">
				<div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 pb-10 pt-8 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-4 lg:pb-16 lg:pt-14">
					<div className="min-w-0">
						<span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wide">
							<span className="size-1.5 rounded-full bg-accent" />
							{t("hero_pill")}
						</span>
						<h1 className="mt-6 font-bold tracking-tight">
							<span className="block text-[3.25rem] leading-none md:text-[5.5rem]">
								Teen<span className="text-accent-ink">Fin.</span>
							</span>
							<span className="mt-3 block text-4xl leading-[1.05] md:text-[3.75rem]">{t("hero_line1")}</span>
							<span className="block text-4xl leading-[1.1] text-accent-ink md:text-[3.75rem]">{t("hero_line2")}</span>
						</h1>
						<p className="mt-6 max-w-lg text-base leading-7 text-secondary md:text-lg md:leading-8">{t("hero_sub")}</p>
						<div className="mt-8 flex flex-col gap-3 sm:flex-row">
							<Link
								to={cta}
								className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-btn)] bg-accent px-6 py-4 text-base font-semibold text-accent-fg shadow-sm transition-opacity hover:opacity-90"
							>
								{s && s.lessons_completed > 0 ? t("continue_learning") : t("start_learning")}
								<ArrowUpRight className="size-5" />
							</Link>
							<Link
								to="/academy"
								className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-btn)] border border-border bg-surface px-6 py-4 text-base font-semibold transition-colors hover:border-border-strong"
							>
								<BookOpen className="size-5" />
								{t("explore_academy")}
							</Link>
						</div>
						{next && (
							<Link to={cta} className="mt-8 flex max-w-md items-center gap-3 rounded-xl text-sm text-secondary hover:text-primary">
								<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
									<BookOpen className="size-4" />
								</span>
								<span className="min-w-0">
									<span className="block text-xs text-tertiary">
										{t("hero_next")} · {t("module")} {next.module_position}
									</span>
									<span className="block truncate font-medium text-primary">{pick(next, "title")}</span>
								</span>
							</Link>
						)}
					</div>

					<div className="relative min-w-0">
						<HeroArt className="h-auto w-full" />
						<div className="mt-2 flex items-center gap-3 rounded-2xl border border-border-weak bg-surface p-4 shadow-lg sm:absolute sm:bottom-4 sm:right-2 sm:mt-0 sm:max-w-[18rem] md:bottom-6 md:right-4 md:p-5">
							<span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink md:size-12">
								<TrendingUp className="size-5 md:size-6" strokeWidth={2.5} />
							</span>
							<span className="min-w-0">
								<span className="block text-sm font-semibold md:text-base">{t("hero_card_title")}</span>
								<span className="mt-0.5 block text-xs text-secondary md:text-sm">{t("hero_card_sub")}</span>
							</span>
						</div>
					</div>
				</div>
			</section>

			<section className="border-y border-border-weak bg-surface">
				<div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 md:px-8 lg:grid-cols-4 lg:py-8">
					{features.map((f, i) => (
						<div key={i} className="flex min-w-0 items-center gap-3">
							<f.icon className="size-6 shrink-0 text-accent-ink" />
							<span className="text-sm font-semibold md:text-base">{f.text}</span>
						</div>
					))}
				</div>
			</section>

			<section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
				<div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
					<div className="min-w-0">
						<p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-ink">{t("academy_eyebrow")}</p>
						<h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{t("academy_home_title")}</h2>
						<p className="mt-3 max-w-xl text-base text-secondary">{t("academy_home_sub")}</p>
					</div>
					<Link to="/academy" className="inline-flex shrink-0 items-center gap-2 text-base font-medium text-accent-ink hover:underline">
						{t("explore_modules")} <ArrowRight className="size-5" />
					</Link>
				</div>
				<div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
					{!modules
						? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 w-full" />)
						: modules.map((m) => <ModuleCard key={m.id} m={m} />)}
				</div>
			</section>

			<section className="border-t border-border-weak bg-hero">
				<div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
					<p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-ink">{t("progress_eyebrow")}</p>
					<h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
						{t("hello")}, {name}. {t("progress_title")}
					</h2>

					<div className="mt-8 grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface lg:grid-cols-4">
						<div className="border-b border-r border-border-weak p-5 lg:border-b-0">
							<p className="text-sm text-secondary">{t("level")}</p>
							{s ? (
								<p className="mt-1 text-3xl font-bold tabular-nums">
									{s.level}
									<span className="text-base font-medium text-tertiary"> / {s.maxLevel}</span>
								</p>
							) : (
								<Skeleton className="mt-2 h-8 w-16" />
							)}
							{s && <ProgressBar value={levelPct} className="mt-3" />}
							{s && (
								<p className="mt-1.5 text-xs text-tertiary">
									{s.nextLevelAt ? `${num(s.nextLevelAt - s.xp)} XP ${t("to_next_level")} ${s.level + 1}` : t("max_level")}
								</p>
							)}
						</div>
						<div className="border-b border-border-weak p-5 lg:border-b-0 lg:border-r">
							<p className="text-sm text-secondary">{t("xp")}</p>
							{s ? <p className="mt-1 text-3xl font-bold tabular-nums">{num(s.xp)}</p> : <Skeleton className="mt-2 h-8 w-16" />}
						</div>
						<div className="border-r border-border-weak p-5">
							<p className="text-sm text-secondary">{t("streak")}</p>
							{s ? (
								<p className="mt-1 flex items-center gap-1.5 text-3xl font-bold tabular-nums">
									<Flame className={`size-6 ${s.activeToday ? "text-warning-ink" : "text-tertiary"}`} />
									{s.streak} <span className="text-base font-medium text-tertiary">{t("days")}</span>
								</p>
							) : (
								<Skeleton className="mt-2 h-8 w-16" />
							)}
							{s && <p className="mt-1.5 text-xs text-tertiary">{s.activeToday ? t("streak_today") : t("streak_keep")}</p>}
						</div>
						<div className="p-5">
							<p className="text-sm text-secondary">{t("lessons_done")}</p>
							{s ? (
								<p className="mt-1 text-3xl font-bold tabular-nums">
									{s.lessons_completed}
									<span className="text-base font-medium text-tertiary"> / {s.lessons_total}</span>
								</p>
							) : (
								<Skeleton className="mt-2 h-8 w-16" />
							)}
							{s && <ProgressBar value={(s.lessons_completed / Math.max(1, s.lessons_total)) * 100} className="mt-3" />}
						</div>
					</div>

					<div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
						<div className="min-w-0">
							<h3 className="mb-3 text-lg font-semibold">{t("recent_activity")}</h3>
							{!activity ? (
								<Skeleton className="h-40 w-full" />
							) : activity.length === 0 ? (
								<p className="rounded-2xl border border-dashed border-border bg-surface p-5 text-sm text-secondary">{t("no_activity")}</p>
							) : (
								<ul className="divide-y divide-border-weak rounded-2xl border border-border bg-surface">
									{activity.map((a) => {
										const I = a.source === "lesson" ? BookOpen : a.source === "quiz" ? ListChecks : PencilRuler;
										const label = a.source === "lesson" ? t("act_lesson") : a.source === "quiz" ? t("act_quiz") : t("act_exercise");
										return (
											<li key={a.id} className="flex items-center gap-3 px-4 py-3">
												<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
													<I className="size-4" />
												</span>
												<div className="min-w-0 flex-1">
													<p className="text-sm font-medium">{label}</p>
													<p className="truncate text-xs text-tertiary">
														{pick(a, "title")} · {date(a.created_at)}
													</p>
												</div>
												<span className="text-sm font-semibold text-accent-ink tabular-nums">+{a.amount} XP</span>
											</li>
										);
									})}
								</ul>
							)}
						</div>
						<div className="min-w-0">
							<div className="mb-3 flex items-center justify-between">
								<h3 className="text-lg font-semibold">{t("achievements_title")}</h3>
								<Link to="/achievements" className="text-sm font-medium text-accent-ink hover:underline">
									{earned.length}/{achievements?.length ?? 0}
								</Link>
							</div>
							<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
								{(achievements ?? []).slice(0, 6).map((a) => (
									<div key={a.id} className={`flex items-center gap-3 rounded-xl border p-3 ${a.earned_at ? "border-border bg-surface" : "border-border-weak"}`}>
										<span
											className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${a.earned_at ? "bg-warning-weak text-warning-ink" : "bg-inset text-tertiary"}`}
										>
											<Icon name={a.icon} className="size-4" />
										</span>
										<span className={`min-w-0 truncate text-xs font-medium ${a.earned_at ? "" : "text-tertiary"}`}>{pick(a, "title")}</span>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}

import React from "react";
import { Link } from "react-router-dom";
import { Settings, Check } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { useProfile, useAcademy } from "../lib/api";
import { ProgressBar, Skeleton } from "../lib/ui";

const threshold = (l: number) => 7 * l * (l - 1);

export default function ProfilePage() {
	const { t, pick, num } = useI18n();
	const { data } = useProfile();
	const { data: modules } = useAcademy();
	const user = data?.user;
	const s = data?.stats;
	const quizzed = (modules ?? []).flatMap((m) => m.lessons.filter((l) => l.best_correct !== null).map((l) => ({ ...l, mpos: m.position })));
	const initial = (user?.display_name || user?.email || "?").charAt(0).toUpperCase();

	return (
		<div className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-10">
			<div className="flex items-center justify-between gap-4">
				<div className="flex min-w-0 items-center gap-4">
					<span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-xl font-semibold text-accent-fg">{initial}</span>
					<div className="min-w-0">
						<h1 className="truncate text-2xl font-semibold tracking-tight">{user?.display_name || "—"}</h1>
						<p className="truncate text-sm text-secondary">{user?.email}</p>
					</div>
				</div>
				<Link to="/settings" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-inset">
					<Settings className="size-4" /> <span className="hidden sm:inline">{t("nav_settings")}</span>
				</Link>
			</div>

			<section className="mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface md:grid-cols-4">
				{[
					{ label: t("level"), value: s ? `${s.level}` : null },
					{ label: t("xp"), value: s ? num(s.xp) : null },
					{ label: t("streak"), value: s ? `${s.streak} ${t("days")}` : null },
					{ label: t("achievements_count"), value: s ? `${s.achievements}` : null },
				].map((f, i) => (
					<div
						key={i}
						className={`p-4 ${i < 2 ? "border-b border-border-weak md:border-b-0" : ""} ${i % 2 === 0 ? "border-r border-border-weak" : "md:border-r"} ${i === 3 ? "md:border-r-0" : ""}`}
					>
						<p className="text-sm text-secondary">{f.label}</p>
						{f.value ? <p className="mt-1 text-2xl font-semibold tabular-nums">{f.value}</p> : <Skeleton className="mt-2 h-7 w-14" />}
					</div>
				))}
			</section>

			<div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
				<section className="min-w-0">
					<h2 className="text-lg font-semibold">{t("quiz_results")}</h2>
					{!modules ? (
						<Skeleton className="mt-3 h-32 w-full" />
					) : quizzed.length === 0 ? (
						<p className="mt-3 rounded-2xl border border-dashed border-border p-4 text-sm text-secondary">{t("no_quizzes")}</p>
					) : (
						<ul className="mt-3 divide-y divide-border-weak rounded-2xl border border-border bg-surface">
							{quizzed.map((l) => (
								<li key={l.id}>
									<Link to={`/lesson/${l.id}/quiz`} className="flex items-center gap-3 px-4 py-3 hover:bg-inset">
										<span className="w-10 shrink-0 text-xs text-tertiary tabular-nums">
											{l.mpos}.{l.position}
										</span>
										<span className="min-w-0 flex-1 truncate text-sm">{pick(l, "title")}</span>
										<span className={`text-sm font-semibold tabular-nums ${l.best_correct === l.question_count ? "text-success-ink" : ""}`}>
											{l.best_correct}/{l.question_count}
										</span>
									</Link>
								</li>
							))}
						</ul>
					)}

					<h2 className="mt-8 text-lg font-semibold">{t("xp_rules")}</h2>
					<ul className="mt-3 space-y-2 text-sm text-secondary">
						{[t("xp_rule_lesson"), t("xp_rule_quiz"), t("xp_rule_ex")].map((r, i) => (
							<li key={i} className="flex gap-2">
								<span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
								{r}
							</li>
						))}
					</ul>
				</section>

				<section className="min-w-0">
					<h2 className="text-lg font-semibold">{t("levels")}</h2>
					{s && s.nextLevelAt && (
						<div className="mt-3">
							<ProgressBar value={((s.xp - s.levelStart) / (s.nextLevelAt - s.levelStart)) * 100} />
							<p className="mt-1.5 text-xs text-tertiary">
								{num(s.nextLevelAt - s.xp)} XP {t("to_next_level")} {s.level + 1}
							</p>
						</div>
					)}
					<ol className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
						{Array.from({ length: 20 }).map((_, i) => {
							const l = i + 1;
							const reached = s ? s.level >= l : false;
							const current = s?.level === l;
							return (
								<li
									key={l}
									className={`rounded-xl border px-2 py-2 text-center ${current ? "border-accent bg-accent-soft" : reached ? "border-border bg-surface" : "border-border-weak"}`}
								>
									<p className={`flex items-center justify-center gap-1 text-sm font-semibold ${reached ? "" : "text-tertiary"}`}>
										{reached && !current && <Check className="size-3 text-success-ink" />}
										{l}
									</p>
									<p className="text-[11px] text-tertiary tabular-nums">{num(threshold(l))}</p>
								</li>
							);
						})}
					</ol>
				</section>
			</div>
		</div>
	);
}

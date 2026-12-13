import React from "react";
import { useI18n } from "../lib/i18n";
import { useAchievements } from "../lib/api";
import { Icon, Skeleton } from "../lib/ui";

export default function AchievementsPage() {
	const { t, pick, date } = useI18n();
	const { data } = useAchievements();
	const earned = (data ?? []).filter((a) => a.earned_at).length;

	return (
		<div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
			<h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{t("achievements_title")}</h1>
			{data && (
				<p className="mt-2 text-sm text-secondary tabular-nums">
					{t("earned")}: {earned} / {data.length}
				</p>
			)}
			<div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{!data
					? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
					: data.map((a) => (
							<div key={a.id} className={`flex items-start gap-4 rounded-2xl border p-4 ${a.earned_at ? "border-border bg-surface" : "border-border-weak"}`}>
								<span
									className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${a.earned_at ? "bg-warning-weak text-warning-ink" : "bg-inset text-tertiary"}`}
								>
									<Icon name={a.icon} className="size-6" />
								</span>
								<div className="min-w-0">
									<p className={`font-semibold ${a.earned_at ? "" : "text-secondary"}`}>{pick(a, "title")}</p>
									<p className="mt-0.5 text-sm text-secondary">{pick(a, "description")}</p>
									<p className={`mt-1.5 text-xs ${a.earned_at ? "text-success-ink" : "text-tertiary"}`}>
										{a.earned_at ? `${t("earned")} · ${date(a.earned_at)}` : t("locked")}
									</p>
								</div>
							</div>
						))}
			</div>
		</div>
	);
}

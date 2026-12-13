import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, CheckCircle2 } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { lessonState, type Module } from "../lib/api";
import { ModuleBadge, ProgressBar } from "../lib/ui";

export function ModuleCard({ m }: { m: Module }) {
	const { t, pick } = useI18n();
	const published = m.lessons.filter((l) => l.published);
	const done = published.filter((l) => lessonState(l) === "done").length;
	const open = published.length > 0;
	const minutes = m.lessons.reduce((s, l) => s + (l.minutes || 12), 0);
	const complete = open && done === m.lessons.length;

	return (
		<Link
			to={`/academy/${m.slug}`}
			className="group flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lg md:p-8"
		>
			<div className="flex items-start justify-between gap-4">
				<ModuleBadge icon={m.icon} size="lg" />
				<span className="pt-1 text-xs font-medium tracking-wide text-tertiary">
					{t("module").toUpperCase()} {String(m.position).padStart(2, "0")}
				</span>
			</div>
			<h3 className="mt-8 text-xl font-semibold tracking-tight">{pick(m, "title")}</h3>
			<p className="mt-2 text-sm leading-6 text-secondary">{pick(m, "description")}</p>

			<div className="mt-auto pt-6">
				{open && done > 0 && !complete && (
					<div className="mb-4 flex items-center gap-3">
						<ProgressBar value={(done / m.lessons.length) * 100} />
						<span className="shrink-0 text-xs text-tertiary tabular-nums">
							{done}/{m.lessons.length}
						</span>
					</div>
				)}
				<div className="flex items-center justify-between gap-3 border-t border-border-weak pt-4 text-xs text-tertiary">
					<span className="flex flex-wrap items-center gap-x-2 gap-y-1">
						<BookOpen className="size-4" />
						{m.lessons.length} {t("lessons_n")}
						<span aria-hidden>·</span>
						{minutes} {t("min")}
						{!open && <span className="ml-1 rounded-full bg-inset px-2 py-0.5 font-medium text-secondary">{t("coming_soon")}</span>}
						{complete && (
							<span className="ml-1 flex items-center gap-1 font-medium text-success-ink">
								<CheckCircle2 className="size-3.5" /> {t("done")}
							</span>
						)}
					</span>
					<ArrowUpRight className="size-5 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
				</div>
			</div>
		</Link>
	);
}

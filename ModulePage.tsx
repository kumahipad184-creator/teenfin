import React from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft, Check, Clock, Lock, BookOpen, ListChecks, PencilRuler } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { useAcademy, lessonState } from "../lib/api";
import { ModuleBadge, Skeleton } from "../lib/ui";

export default function ModulePage() {
	const { slug } = useParams();
	const { t, pick } = useI18n();
	const { data: modules } = useAcademy();
	const m = modules?.find((x) => x.slug === slug);

	if (!modules) {
		return (
			<div className="mx-auto max-w-3xl space-y-3 px-4 py-10">
				<Skeleton className="h-10 w-64" />
				<Skeleton className="h-24 w-full" />
				<Skeleton className="h-24 w-full" />
			</div>
		);
	}
	if (!m) {
		return (
			<div className="mx-auto max-w-3xl px-4 py-10">
				<Link to="/academy" className="text-sm text-accent-ink">
					{t("back_academy")}
				</Link>
			</div>
		);
	}

	const anyPublished = m.lessons.some((l) => l.published);

	return (
		<div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-10">
			<Link to="/academy" className="inline-flex items-center gap-1 text-sm text-secondary hover:text-primary">
				<ChevronLeft className="size-4" /> {t("nav_academy")}
			</Link>
			<div className="mt-4 flex items-start gap-4">
				<ModuleBadge position={m.position} icon={m.icon} size="lg" />
				<div className="min-w-0">
					<p className="text-sm text-tertiary">
						{t("module")} {m.position}
					</p>
					<h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{pick(m, "title")}</h1>
					<p className="mt-2 text-sm leading-6 text-secondary">{pick(m, "description")}</p>
				</div>
			</div>

			{!anyPublished && <p className="mt-6 rounded-2xl border border-dashed border-border p-4 text-sm text-secondary">{t("coming_soon_sub")}</p>}

			<ol className="mt-6 space-y-3">
				{m.lessons.map((l) => {
					const st = lessonState(l);
					const inner = (
						<div className="flex items-start gap-4">
							<span
								className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
									!l.published
										? "bg-inset text-tertiary"
										: st === "done"
											? "bg-success text-accent-fg"
											: st === "in_progress"
												? "bg-accent-soft text-accent-ink"
												: "bg-inset text-secondary"
								}`}
							>
								{!l.published ? <Lock className="size-4" /> : st === "done" ? <Check className="size-4" /> : l.position}
							</span>
							<div className="min-w-0 flex-1">
								<p className={`font-medium ${l.published ? "" : "text-tertiary"}`}>{pick(l, "title")}</p>
								{l.published ? (
									<>
										{pick(l, "summary") && <p className="mt-1 text-sm leading-6 text-secondary">{pick(l, "summary")}</p>}
										<div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tertiary">
											<span className="flex items-center gap-1">
												<Clock className="size-3.5" />
												{l.minutes} {t("min")}
											</span>
											<span className={`flex items-center gap-1 ${l.read ? "text-success-ink" : ""}`}>
												<BookOpen className="size-3.5" />
												{t("read_short")}
											</span>
											<span className={`flex items-center gap-1 ${l.best_correct !== null ? "text-success-ink" : ""}`}>
												<ListChecks className="size-3.5" />
												{t("quiz_short")}
												{l.best_correct !== null ? ` ${l.best_correct}/${l.question_count}` : ""}
											</span>
											<span className={`flex items-center gap-1 ${l.exercise_submitted ? "text-success-ink" : ""}`}>
												<PencilRuler className="size-3.5" />
												{t("ex_short")}
											</span>
										</div>
									</>
								) : (
									<p className="mt-1 text-xs text-tertiary">{t("coming_soon")}</p>
								)}
							</div>
						</div>
					);
					return (
						<li key={l.id}>
							{l.published ? (
								<Link to={`/lesson/${l.id}`} className="block rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-border-strong">
									{inner}
								</Link>
							) : (
								<div className="rounded-2xl border border-border-weak p-4">{inner}</div>
							)}
						</li>
					);
				})}
			</ol>
		</div>
	);
}

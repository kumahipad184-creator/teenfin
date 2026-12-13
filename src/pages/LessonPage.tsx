import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ChevronLeft, ChevronRight, ListChecks, PencilRuler } from "lucide-react";
import { Button } from "../components/Button";
import { toast } from "../components/Toast";
import { LessonHeader } from "../components/LessonHeader";
import { Markdown, headings } from "../lib/Markdown";
import { useI18n } from "../lib/i18n";
import { send } from "../lib/api";
import { useLesson } from "../lib/useLesson";
import { Skeleton, rewardToast } from "../lib/ui";

export function LessonLoading() {
	return (
		<div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
			<Skeleton className="h-4 w-40" />
			<Skeleton className="h-9 w-3/4" />
			<Skeleton className="h-64 w-full" />
		</div>
	);
}

export function LessonMissing() {
	const { t } = useI18n();
	return (
		<div className="mx-auto max-w-3xl px-4 py-16 text-center">
			<p className="text-lg font-semibold">{t("not_found")}</p>
			<Link to="/academy" className="mt-3 inline-block text-sm font-medium text-accent-ink">
				{t("back_academy")}
			</Link>
		</div>
	);
}

export default function LessonPage() {
	const { id } = useParams();
	const { t, lang } = useI18n();
	const qc = useQueryClient();
	const { data: lesson, isLoading } = useLesson(id);
	const [busy, setBusy] = useState(false);

	if (isLoading) return <LessonLoading />;
	if (!lesson) return <LessonMissing />;

	const body = lang === "en" ? lesson.body_en : lesson.body_ru;
	const toc = headings(body);

	const complete = async () => {
		setBusy(true);
		try {
			const r = await send(`/app-api/lessons/${lesson.id}/complete`, "POST");
			rewardToast(r.xp, r.achievements, lang);
			await qc.invalidateQueries();
		} catch {
			toast.error(t("error_generic"));
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
			<div className="max-w-3xl">
				<LessonHeader lesson={lesson} />
			</div>
			<div className="mt-8 grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,48rem)_1fr]">
				<article className="min-w-0">
					<Markdown source={body} />

					<section className="mt-12 rounded-2xl border border-border bg-surface p-5 md:p-6">
						{lesson.read ? (
							<p className="flex items-center gap-2 font-semibold text-success-ink">
								<CheckCircle2 className="size-5" /> {t("marked_read")}
							</p>
						) : (
							<Button variant="primary" onClick={complete} isLoading={busy} className="w-full md:w-auto">
								{t("mark_read")} · +20 XP
							</Button>
						)}
						<h2 className="mt-6 text-lg font-semibold">{t("next_steps")}</h2>
						<p className="mt-1 text-sm text-secondary">{t("next_steps_sub")}</p>
						<div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
							<Link to={`/lesson/${lesson.id}/quiz`} className="flex items-center gap-3 rounded-xl bg-inset p-4 transition-colors hover:bg-accent-soft">
								<ListChecks className="size-5 text-accent-ink" />
								<div className="min-w-0">
									<p className="text-sm font-semibold">{t("tab_quiz")}</p>
									<p className="text-xs text-secondary">
										{lesson.best_correct !== null
											? `${t("best")}: ${lesson.best_correct}/${lesson.question_count}`
											: `${lesson.question_count} · ≤ 70 XP`}
									</p>
								</div>
							</Link>
							{lesson.has_exercise && (
								<Link to={`/lesson/${lesson.id}/exercise`} className="flex items-center gap-3 rounded-xl bg-inset p-4 transition-colors hover:bg-accent-soft">
									<PencilRuler className="size-5 text-accent-ink" />
									<div className="min-w-0">
										<p className="text-sm font-semibold">{t("tab_exercise")}</p>
										<p className="text-xs text-secondary">{lesson.exercise_submitted ? t("submitted") : "+15 XP"}</p>
									</div>
								</Link>
							)}
						</div>
					</section>

					<div className="mt-6 flex items-center justify-between gap-3">
						{lesson.prev_id ? (
							<Link to={`/lesson/${lesson.prev_id}`} className="flex items-center gap-1 text-sm font-medium text-secondary hover:text-primary">
								<ChevronLeft className="size-4" /> {t("prev_lesson")}
							</Link>
						) : (
							<span />
						)}
						{lesson.next_id && (
							<Link to={`/lesson/${lesson.next_id}`} className="flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline">
								{t("next_lesson")} <ChevronRight className="size-4" />
							</Link>
						)}
					</div>
				</article>

				<aside className="hidden xl:block">
					<nav className="sticky top-24 space-y-1 border-l border-border-weak pl-4 text-sm">
						{toc.map((h) => (
							<a key={h.id} href={`#${h.id}`} className="block py-1 text-tertiary hover:text-primary">
								{h.text}
							</a>
						))}
					</nav>
				</aside>
			</div>
		</div>
	);
}

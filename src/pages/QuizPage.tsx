import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, RotateCcw } from "lucide-react";
import { Button } from "../components/Button";
import { toast } from "../components/Toast";
import { LessonHeader } from "../components/LessonHeader";
import { useI18n } from "../lib/i18n";
import { send, type NewAchievement } from "../lib/api";
import { useLesson } from "../lib/useLesson";
import { rewardToast } from "../lib/ui";
import { LessonLoading, LessonMissing } from "./LessonPage";

type Question = { id: string; position: number; question_ru: string; question_en: string; options_ru: string[]; options_en: string[] };
type Attempt = { id: string; correct_count: number; total: number; xp_awarded: number; created_at: string };
type Result = {
	question_id: string;
	chosen: number | null;
	correct_index: number;
	correct: boolean;
	explanation_ru: string;
	explanation_en: string;
};
type Graded = { correct: number; total: number; previous_best: number; xp: number; results: Result[]; achievements: NewAchievement[] };

const LETTERS = ["A", "B", "C", "D"];

export default function QuizPage() {
	const { id } = useParams();
	const { t, pick, lang, date } = useI18n();
	const qc = useQueryClient();
	const { data: lesson, isLoading } = useLesson(id);
	const { data: quiz } = useQuery<{ questions: Question[]; attempts: Attempt[] }>({
		queryKey: ["quiz", id],
		enabled: !!id,
		queryFn: () => fetch(`/app-api/lessons/${id}/quiz`).then((r) => r.json()),
	});
	const [answers, setAnswers] = useState<Record<string, number>>({});
	const [graded, setGraded] = useState<Graded | null>(null);
	const [busy, setBusy] = useState(false);

	if (isLoading) return <LessonLoading />;
	if (!lesson) return <LessonMissing />;

	const questions = quiz?.questions ?? [];
	const answeredCount = Object.keys(answers).length;
	const resultFor = (qid: string) => graded?.results.find((r) => r.question_id === qid);

	const submit = async () => {
		setBusy(true);
		try {
			const r: Graded = await send(`/app-api/lessons/${id}/quiz`, "POST", { answers });
			setGraded(r);
			rewardToast(r.xp, r.achievements, lang);
			window.scrollTo({ top: 0, behavior: "smooth" });
			await qc.invalidateQueries();
		} catch {
			toast.error(t("error_generic"));
		} finally {
			setBusy(false);
		}
	};

	const retry = () => {
		setAnswers({});
		setGraded(null);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const best = quiz?.attempts.length ? Math.max(...quiz.attempts.map((a) => a.correct_count)) : null;

	return (
		<div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-10">
			<LessonHeader lesson={lesson} />

			{graded ? (
				<section className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 md:flex-row md:items-center md:justify-between">
					<div>
						<p className="text-sm text-secondary">{t("your_score")}</p>
						<p className="text-3xl font-semibold tabular-nums">
							{graded.correct} <span className="text-lg text-tertiary">/ {graded.total}</span>
						</p>
						<p className="mt-1 text-sm text-secondary">
							{graded.xp > 0 ? <span className="font-semibold text-accent-ink">+{graded.xp} XP</span> : t("no_xp_hint")}
						</p>
					</div>
					<Button variant="secondary" onClick={retry}>
						<RotateCcw className="size-4" /> {t("retry")}
					</Button>
				</section>
			) : (
				<p className="mt-6 text-sm leading-6 text-secondary">{t("quiz_intro")}</p>
			)}

			<ol className="mt-6 space-y-5">
				{questions.map((q, qi) => {
					const opts = lang === "en" ? q.options_en : q.options_ru;
					const res = resultFor(q.id);
					return (
						<li key={q.id} className="rounded-2xl border border-border bg-surface p-4 md:p-5">
							<div className="flex items-start gap-3">
								<span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-inset text-xs font-semibold text-secondary">{qi + 1}</span>
								<p className="pt-0.5 font-medium leading-6">{pick(q, "question")}</p>
							</div>
							<div className="mt-4 grid grid-cols-1 gap-2">
								{opts.map((o, oi) => {
									const selected = (res ? res.chosen : answers[q.id]) === oi;
									const isCorrect = res && oi === res.correct_index;
									const isWrongPick = res && selected && !res.correct;
									let cls = "border-border hover:border-border-strong";
									if (!res && selected) cls = "border-accent bg-accent-soft";
									if (isCorrect) cls = "border-success bg-success-weak";
									if (isWrongPick) cls = "border-error bg-error-weak";
									return (
										<button
											key={oi}
											type="button"
											disabled={!!res}
											onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
											aria-pressed={selected}
											className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-default ${cls}`}
										>
											<span
												className={`flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${selected && !res ? "bg-accent text-accent-fg" : "bg-inset text-secondary"}`}
											>
												{isCorrect ? <Check className="size-3.5 text-success-ink" /> : isWrongPick ? <X className="size-3.5 text-error-ink" /> : LETTERS[oi]}
											</span>
											<span className="min-w-0 pt-0.5">{o}</span>
										</button>
									);
								})}
							</div>
							{res && (
								<div className={`mt-3 rounded-xl px-3 py-2.5 text-sm leading-6 ${res.correct ? "bg-success-weak text-success-ink" : "bg-error-weak text-error-ink"}`}>
									<span className="font-semibold">{res.correct ? t("correct") : t("incorrect")}.</span> {pick(res, "explanation")}
								</div>
							)}
						</li>
					);
				})}
			</ol>

			{!graded && questions.length > 0 && (
				<div className="sticky bottom-20 mt-6 flex items-center justify-between gap-3 rounded-2xl border border-border bg-raised p-3 shadow-lg md:bottom-4">
					<span className="pl-2 text-sm text-secondary tabular-nums">
						{t("answered")}: {answeredCount}/{questions.length}
					</span>
					<Button variant="primary" onClick={submit} isLoading={busy} disabled={answeredCount < questions.length}>
						{t("submit_quiz")}
					</Button>
				</div>
			)}

			{quiz && quiz.attempts.length > 0 && (
				<section className="mt-10">
					<h2 className="text-lg font-semibold">{t("attempts")}</h2>
					<ul className="mt-3 divide-y divide-border-weak rounded-2xl border border-border bg-surface">
						{quiz.attempts.map((a) => (
							<li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
								<span className="text-secondary">{date(a.created_at)}</span>
								<span className="flex items-center gap-3">
									<span className={`font-semibold tabular-nums ${a.correct_count === best ? "text-primary" : "text-secondary"}`}>
										{a.correct_count}/{a.total}
									</span>
									<span className={`w-16 text-right text-xs tabular-nums ${a.xp_awarded ? "font-semibold text-accent-ink" : "text-tertiary"}`}>
										{a.xp_awarded ? `+${a.xp_awarded} XP` : t("no_xp_attempt")}
									</span>
								</span>
							</li>
						))}
					</ul>
				</section>
			)}
		</div>
	);
}

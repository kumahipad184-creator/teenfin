import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X, Lightbulb, ListChecks } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import { Label } from "../components/Label";
import { toast } from "../components/Toast";
import { LessonHeader } from "../components/LessonHeader";
import { useI18n } from "../lib/i18n";
import { send } from "../lib/api";
import { useLesson } from "../lib/useLesson";
import { rewardToast } from "../lib/ui";
import { LessonLoading, LessonMissing } from "./LessonPage";

type Field = {
	key: string;
	type: "text" | "textarea" | "number";
	group?: "income" | "expense";
	label_ru: string;
	label_en: string;
	placeholder_ru?: string;
	placeholder_en?: string;
};
type Item = { key: string; label_ru: string; label_en: string; answer: string; why_ru: string; why_en: string };
type Category = { key: string; label_ru: string; label_en: string };
type Exercise = {
	kind: "form" | "classify";
	calc?: "hours" | "balance" | "goal" | "rule503020";
	prompt_ru: string;
	prompt_en: string;
	fields?: Field[];
	categories?: Category[];
	items?: Item[];
	sample_ru: string;
	sample_en: string;
	criteria_ru: string[];
	criteria_en: string[];
};
type ExerciseResponse = {
	lesson_id: string;
	exercise: Exercise;
	response: { answers: Record<string, string>; submitted: boolean; updated_at: string } | null;
};

const n = (v: string | undefined) => {
	const x = Number(String(v ?? "").replace(/\s/g, "").replace(",", "."));
	return Number.isFinite(x) ? x : 0;
};
const has = (v: string | undefined) => String(v ?? "").trim() !== "";

function Calc({ ex, a }: { ex: Exercise; a: Record<string, string> }) {
	const { t, money, num } = useI18n();
	if (!ex.calc) return null;
	let content: React.ReactNode = <p className="text-sm text-tertiary">{t("fill_to_calc")}</p>;

	if (ex.calc === "hours" && has(a.price) && n(a.rate) > 0) {
		const h = n(a.price) / n(a.rate);
		content = (
			<div>
				<p className="text-sm text-secondary">{t("calc_hours")}</p>
				<p className="text-2xl font-semibold tabular-nums">
					{num(Math.round(h * 10) / 10)} {t("calc_hours_unit")}
				</p>
				<p className="mt-1 font-mono text-xs text-tertiary">
					{money(n(a.price))} ÷ {money(n(a.rate))}
				</p>
			</div>
		);
	}
	if (ex.calc === "balance") {
		const inc = (ex.fields ?? []).filter((f) => f.group === "income").reduce((s, f) => s + n(a[f.key]), 0);
		const exp = (ex.fields ?? []).filter((f) => f.group === "expense").reduce((s, f) => s + n(a[f.key]), 0);
		if (inc > 0 || exp > 0) {
			const bal = inc - exp;
			const tone = bal > 0 ? "text-success-ink" : bal < 0 ? "text-error-ink" : "text-warning-ink";
			content = (
				<div className="grid grid-cols-3 gap-3">
					<div>
						<p className="text-sm text-secondary">{t("calc_income")}</p>
						<p className="text-lg font-semibold tabular-nums">{money(inc)}</p>
					</div>
					<div>
						<p className="text-sm text-secondary">{t("calc_expenses")}</p>
						<p className="text-lg font-semibold tabular-nums">{money(exp)}</p>
					</div>
					<div>
						<p className="text-sm text-secondary">{t("calc_balance")}</p>
						<p className={`text-lg font-semibold tabular-nums ${tone}`}>
							{bal > 0 ? "+" : ""}
							{money(bal)}
						</p>
					</div>
					<p className={`col-span-3 text-sm ${tone}`}>{bal > 0 ? t("surplus") : bal < 0 ? t("deficit") : t("zero")}</p>
				</div>
			);
		}
	}
	if (ex.calc === "goal" && has(a.target) && n(a.weekly) > 0) {
		const left = Math.max(0, n(a.target) - n(a.current));
		const weeks = Math.ceil(left / n(a.weekly));
		content =
			left === 0 ? (
				<p className="text-lg font-semibold text-success-ink">{t("goal_reached")}</p>
			) : (
				<div className="grid grid-cols-2 gap-3">
					<div>
						<p className="text-sm text-secondary">{t("calc_left")}</p>
						<p className="text-lg font-semibold tabular-nums">{money(left)}</p>
					</div>
					<div>
						<p className="text-sm text-secondary">{t("calc_weeks")}</p>
						<p className="text-lg font-semibold tabular-nums">
							{weeks} {t("weeks")}
						</p>
						<p className="text-xs text-tertiary">
							{t("approx_months")} {num(Math.round((weeks / 4.345) * 10) / 10)}
						</p>
					</div>
					<p className="col-span-2 font-mono text-xs text-tertiary">
						({money(n(a.target))} − {money(n(a.current))}) ÷ {money(n(a.weekly))}
					</p>
				</div>
			);
	}
	if (ex.calc === "rule503020" && n(a.income) > 0) {
		const inc = n(a.income);
		const rows = [
			{ label: t("bucket_needs"), pct: 50, actual: n(a.needs) },
			{ label: t("bucket_wants"), pct: 30, actual: n(a.wants) },
			{ label: t("bucket_savings"), pct: 20, actual: n(a.savings) },
		];
		content = (
			<div className="overflow-x-auto">
				<table className="w-full min-w-[320px] text-left text-sm">
					<thead>
						<tr className="text-secondary">
							<th className="pb-2 font-medium"></th>
							<th className="pb-2 font-medium">{t("by_rule")}</th>
							<th className="pb-2 font-medium">{t("actual")}</th>
							<th className="pb-2 font-medium">{t("difference")}</th>
						</tr>
					</thead>
					<tbody className="tabular-nums">
						{rows.map((r, i) => {
							const target = (inc * r.pct) / 100;
							const diff = r.actual - target;
							const good = i === 2 ? diff >= 0 : diff <= 0;
							return (
								<tr key={i} className="border-t border-border-weak">
									<td className="py-2 font-medium">
										{r.label} · {r.pct}%
									</td>
									<td className="py-2">{money(target)}</td>
									<td className="py-2">{money(r.actual)}</td>
									<td className={`py-2 font-semibold ${diff === 0 ? "" : good ? "text-success-ink" : "text-error-ink"}`}>
										{diff > 0 ? "+" : ""}
										{money(diff)}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				{rows.reduce((s, r) => s + r.actual, 0) > inc && <p className="mt-2 text-sm text-error-ink">{t("deficit")}</p>}
			</div>
		);
	}
	return <div className="rounded-2xl bg-accent-soft p-4">{content}</div>;
}

export default function ExercisePage() {
	const { id } = useParams();
	const { t, pick, lang, date } = useI18n();
	const qc = useQueryClient();
	const { data: lesson, isLoading } = useLesson(id);
	const { data } = useQuery<ExerciseResponse | null>({
		queryKey: ["exercise", id],
		enabled: !!id,
		queryFn: async () => {
			const r = await fetch(`/app-api/lessons/${id}/exercise`);
			return r.ok ? r.json() : null;
		},
	});
	const [a, setA] = useState<Record<string, string>>({});
	const [busy, setBusy] = useState<"save" | "submit" | null>(null);

	useEffect(() => {
		if (data?.response?.answers) setA(data.response.answers);
	}, [data?.response?.updated_at]);

	const ex = data?.exercise;
	const submitted = !!data?.response?.submitted;

	const classifyScore = useMemo(() => {
		if (!ex || ex.kind !== "classify") return null;
		const items = ex.items ?? [];
		return { right: items.filter((it) => a[it.key] === it.answer).length, total: items.length };
	}, [ex, a]);

	if (isLoading) return <LessonLoading />;
	if (!lesson || !lesson.has_exercise) return <LessonMissing />;

	const save = async (submit: boolean) => {
		setBusy(submit ? "submit" : "save");
		try {
			const r = await send(`/app-api/lessons/${id}/exercise`, "PUT", { answers: a, submit });
			if (submit) rewardToast(r.xp, r.achievements, lang);
			if (!submit || r.xp === 0) toast.success(t("saved"));
			await qc.invalidateQueries();
		} catch {
			toast.error(t("error_generic"));
		} finally {
			setBusy(null);
		}
	};

	const allClassified = ex?.kind === "classify" && (ex.items ?? []).every((it) => a[it.key]);

	return (
		<div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-10">
			<LessonHeader lesson={lesson} />

			{!ex ? null : (
				<>
					<p className="mt-6 text-base leading-7">{pick(ex, "prompt")}</p>

					{ex.kind === "form" && (
						<div className="mt-5 space-y-4">
							{(() => {
								const fields = ex.fields ?? [];
								const groups: { title?: string; list: Field[] }[] =
									ex.calc === "balance"
										? [
												{ title: t("calc_income"), list: fields.filter((f) => f.group === "income") },
												{ title: t("calc_expenses"), list: fields.filter((f) => f.group === "expense") },
												{ list: fields.filter((f) => !f.group) },
											]
										: [{ list: fields }];
								return groups.map((g, gi) => (
									<div key={gi} className="space-y-4">
										{g.title && <h2 className="pt-2 text-sm font-semibold text-secondary">{g.title}</h2>}
										<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
											{g.list.map((f) => (
												<div key={f.key} className={`space-y-2 ${f.type === "textarea" || f.type === "text" ? "sm:col-span-2" : ""}`}>
													<Label htmlFor={f.key}>{pick(f, "label")}</Label>
													{f.type === "textarea" ? (
														<Textarea
															id={f.key}
															rows={3}
															value={a[f.key] ?? ""}
															placeholder={pick(f, "placeholder")}
															onChange={(e) => setA({ ...a, [f.key]: e.target.value })}
														/>
													) : (
														<Input
															id={f.key}
															inputMode={f.type === "number" ? "numeric" : undefined}
															type={f.type === "number" ? "number" : "text"}
															min={f.type === "number" ? 0 : undefined}
															value={a[f.key] ?? ""}
															placeholder={pick(f, "placeholder")}
															onChange={(e) => setA({ ...a, [f.key]: e.target.value })}
														/>
													)}
												</div>
											))}
										</div>
									</div>
								));
							})()}
							<Calc ex={ex} a={a} />
						</div>
					)}

					{ex.kind === "classify" && (
						<ul className="mt-5 space-y-2">
							{(ex.items ?? []).map((it) => {
								const chosen = a[it.key];
								const right = chosen === it.answer;
								return (
									<li key={it.key} className="rounded-2xl border border-border bg-surface p-3">
										<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
											<p className="flex min-w-0 items-start gap-2 text-sm">
												{submitted &&
													chosen &&
													(right ? <Check className="mt-0.5 size-4 shrink-0 text-success-ink" /> : <X className="mt-0.5 size-4 shrink-0 text-error-ink" />)}
												<span>{pick(it, "label")}</span>
											</p>
											<div className="flex flex-wrap gap-1.5 sm:shrink-0 sm:justify-end">
												{(ex.categories ?? []).map((cat) => (
													<button
														key={cat.key}
														type="button"
														onClick={() => setA({ ...a, [it.key]: cat.key })}
														aria-pressed={chosen === cat.key}
														className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
															chosen === cat.key ? "border-accent bg-accent text-accent-fg" : "border-border text-secondary hover:border-border-strong"
														}`}
													>
														{pick(cat, "label")}
													</button>
												))}
											</div>
										</div>
										{submitted && chosen && <p className={`mt-2 text-xs ${right ? "text-success-ink" : "text-error-ink"}`}>{pick(it, "why")}</p>}
									</li>
								);
							})}
						</ul>
					)}

					<div className="mt-6 flex flex-wrap items-center gap-3">
						{ex.kind === "form" && !submitted && (
							<Button variant="secondary" onClick={() => save(false)} isLoading={busy === "save"}>
								{t("exercise_save")}
							</Button>
						)}
						<Button
							variant="primary"
							onClick={() => save(true)}
							isLoading={busy === "submit"}
							disabled={ex.kind === "classify" ? !allClassified : Object.values(a).every((v) => !has(v))}
						>
							{ex.kind === "classify" ? t("exercise_check") : submitted ? t("exercise_resubmit") : t("exercise_submit")}
							{!submitted && " · +15 XP"}
						</Button>
						{data?.response && (
							<span className="text-xs text-tertiary">
								{submitted ? t("submitted") : t("saved")} · {date(data.response.updated_at)}
							</span>
						)}
					</div>

					{submitted && ex.kind === "classify" && classifyScore && (
						<p className="mt-4 text-sm font-semibold">
							{t("classify_result")}: {classifyScore.right}/{classifyScore.total}
						</p>
					)}

					{submitted && (
						<section className="mt-8 space-y-4">
							{ex.kind === "form" && <p className="text-sm text-secondary">{t("self_check_note")}</p>}
							<div className="rounded-2xl border border-border bg-surface p-5">
								<h2 className="flex items-center gap-2 font-semibold">
									<Lightbulb className="size-4 text-warning-ink" />
									{t("sample_answer")}
								</h2>
								<p className="mt-2 text-sm leading-6 text-secondary">{pick(ex, "sample")}</p>
								<h2 className="mt-5 flex items-center gap-2 font-semibold">
									<ListChecks className="size-4 text-accent-ink" />
									{t("self_check")}
								</h2>
								<ul className="mt-2 space-y-2">
									{(lang === "en" ? ex.criteria_en : ex.criteria_ru).map((c, i) => (
										<li key={i} className="flex gap-2 text-sm text-secondary">
											<Check className="mt-0.5 size-4 shrink-0 text-tertiary" />
											{c}
										</li>
									))}
								</ul>
							</div>
						</section>
					)}
				</>
			)}
		</div>
	);
}

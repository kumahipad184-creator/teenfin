import React from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronLeft, Clock, Check } from "lucide-react";
import { useI18n } from "../lib/i18n";
import type { LessonDetail } from "../lib/api";

export function LessonHeader({ lesson }: { lesson: LessonDetail }) {
	const { t, pick } = useI18n();
	const tabs = [
		{ to: `/lesson/${lesson.id}`, label: t("tab_lesson"), done: lesson.read, end: true },
		{ to: `/lesson/${lesson.id}/quiz`, label: t("tab_quiz"), done: lesson.best_correct !== null, end: false },
		...(lesson.has_exercise
			? [{ to: `/lesson/${lesson.id}/exercise`, label: t("tab_exercise"), done: lesson.exercise_submitted, end: false }]
			: []),
	];
	return (
		<div>
			<Link to={`/academy/${lesson.module_slug}`} className="inline-flex items-center gap-1 text-sm text-secondary hover:text-primary">
				<ChevronLeft className="size-4" /> {t("module")} {lesson.module_position}: {pick(lesson, "module_title")}
			</Link>
			<p className="mt-4 flex items-center gap-2 text-sm text-tertiary">
				{t("lesson")} {lesson.position}
				<span aria-hidden>·</span>
				<Clock className="size-3.5" /> {lesson.minutes} {t("min")}
			</p>
			<h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">{pick(lesson, "title")}</h1>
			<nav className="mt-5 flex gap-1 border-b border-border-weak" aria-label="Lesson sections">
				{tabs.map((tab) => (
					<NavLink
						key={tab.to}
						to={tab.to}
						end={tab.end}
						className={({ isActive }) =>
							`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
								isActive ? "border-accent text-primary" : "border-transparent text-tertiary hover:text-primary"
							}`
						}
					>
						{tab.done && <Check className="size-3.5 text-success-ink" />}
						{tab.label}
					</NavLink>
				))}
			</nav>
		</div>
	);
}

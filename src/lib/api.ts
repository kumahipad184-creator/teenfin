import { useQuery } from "@tanstack/react-query";

export type Profile = {
	id: string;
	email: string;
	display_name: string | null;
	lang: "ru" | "en";
	theme: "system" | "light" | "dark";
	onboarded: boolean;
};

export type Stats = {
	xp: number;
	level: number;
	levelStart: number;
	nextLevelAt: number | null;
	maxLevel: number;
	streak: number;
	activeToday: boolean;
	lessons_completed: number;
	quizzes_taken: number;
	quiz_attempts: number;
	exercises_submitted: number;
	achievements: number;
	lessons_published: number;
	lessons_total: number;
	avg_best_pct: number;
};

export type NextLesson = { id: string; title_ru: string; title_en: string; module_position: number; position: number; read: boolean } | null;

export type ProfileResponse = { user: Profile | null; stats?: Stats; next?: NextLesson };

export type LessonSummary = {
	id: string;
	module_id: string;
	position: number;
	title_ru: string;
	title_en: string;
	summary_ru: string | null;
	summary_en: string | null;
	minutes: number;
	published: boolean;
	read: boolean;
	best_correct: number | null;
	question_count: number;
	exercise_submitted: boolean;
};

export type Module = {
	id: string;
	position: number;
	slug: string;
	title_ru: string;
	title_en: string;
	description_ru: string;
	description_en: string;
	icon: string;
	lessons: LessonSummary[];
};

export type LessonDetail = LessonSummary & {
	body_ru: string;
	body_en: string;
	has_exercise: boolean;
	module_position: number;
	module_slug: string;
	module_title_ru: string;
	module_title_en: string;
	prev_id: string | null;
	next_id: string | null;
};

export type Achievement = {
	id: string;
	code: string;
	title_ru: string;
	title_en: string;
	description_ru: string;
	description_en: string;
	icon: string;
	earned_at: string | null;
};

export type NewAchievement = { code: string; title_ru: string; title_en: string; icon: string };

export const get = async (url: string) => {
	const r = await fetch(url);
	if (!r.ok) throw new Error(String(r.status));
	return r.json();
};

export const useProfile = () => useQuery<ProfileResponse>({ queryKey: ["profile"], queryFn: () => get("/app-api/profile") });
export const useAcademy = () => useQuery<Module[]>({ queryKey: ["academy"], queryFn: () => get("/app-api/academy") });
export const useAchievements = () => useQuery<Achievement[]>({ queryKey: ["achievements"], queryFn: () => get("/app-api/achievements") });

export async function send(url: string, method: string, body?: unknown) {
	const r = await fetch(url, {
		method,
		headers: { "content-type": "application/json" },
		body: body === undefined ? undefined : JSON.stringify(body),
	});
	if (!r.ok) throw new Error(String(r.status));
	return r.json();
}

export function lessonState(l: LessonSummary): "done" | "in_progress" | "not_started" {
	const quizDone = l.best_correct !== null;
	if (l.read && quizDone) return "done";
	if (l.read || quizDone || l.exercise_submitted) return "in_progress";
	return "not_started";
}

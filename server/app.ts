// TeenFin API — the same routes as the Glide version, now on Postgres (Supabase)
// with sign-in through Supabase Auth.
import { Hono } from "hono";
import { sql } from "./db.js";
import { getUser, type AppUser } from "./auth.js";
import { registerAssistant } from "./assistant.js";

const app = new Hono();

// ---------- XP rules ----------
const XP_LESSON = 20; // reading a lesson, once
const XP_PER_CORRECT = 10; // quiz: only improvements over your best score earn XP (max 70 per lesson)
const XP_EXERCISE = 15; // first submission of an exercise
const MAX_LEVEL = 20;
const TZ = "Asia/Almaty";

// Total XP needed to reach level L: 7·L·(L−1) → L2 = 14, L5 = 140, L10 = 630, L20 = 2660
const levelThreshold = (l: number) => 7 * l * (l - 1);
function levelInfo(xp: number) {
	let level = 1;
	while (level < MAX_LEVEL && xp >= levelThreshold(level + 1)) level++;
	const cur = levelThreshold(level);
	const next = level < MAX_LEVEL ? levelThreshold(level + 1) : null;
	return { level, levelStart: cur, nextLevelAt: next, maxLevel: MAX_LEVEL };
}

function streakFrom(days: string[], today: string) {
	// days: distinct YYYY-MM-DD, newest first
	if (!days.length) return 0;
	const d = (s: string) => new Date(s + "T00:00:00Z").getTime();
	const DAY = 86400000;
	if (d(today) - d(days[0]) > DAY) return 0;
	let streak = 1;
	for (let i = 1; i < days.length; i++) {
		if (d(days[i - 1]) - d(days[i]) === DAY) streak++;
		else break;
	}
	return streak;
}

type UserRow = { id: string; email: string; display_name: string | null; lang: "ru" | "en"; theme: string; onboarded: boolean };

async function ensureUser(c: any): Promise<UserRow | null> {
	const u: AppUser | null = await getUser(c);
	if (!u) return null;
	const [row] = await sql`
		INSERT INTO users (id, email, display_name) VALUES (${u.id}, ${u.email}, ${u.name ?? null})
		ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email
		RETURNING id, email, display_name, lang, theme, onboarded`;
	return row as unknown as UserRow;
}

async function stats(userId: string) {
	const xQ = sql`SELECT COALESCE(SUM(amount),0)::int AS xp FROM xp_events WHERE user_id = ${userId}`;
	const daysQ = sql`
		SELECT DISTINCT (created_at AT TIME ZONE ${TZ})::date::text AS d FROM xp_events WHERE user_id = ${userId} ORDER BY d DESC LIMIT 400`;
	const todayQ = sql`SELECT (NOW() AT TIME ZONE ${TZ})::date::text AS today`;
	const countsQ = sql`
		SELECT
			(SELECT COUNT(*)::int FROM lesson_completions WHERE user_id = ${userId}) AS lessons_completed,
			(SELECT COUNT(DISTINCT lesson_id)::int FROM quiz_attempts WHERE user_id = ${userId}) AS quizzes_taken,
			(SELECT COUNT(*)::int FROM quiz_attempts WHERE user_id = ${userId}) AS quiz_attempts,
			(SELECT COUNT(*)::int FROM exercise_responses WHERE user_id = ${userId} AND submitted) AS exercises_submitted,
			(SELECT COUNT(*)::int FROM user_achievements WHERE user_id = ${userId}) AS achievements,
			(SELECT COUNT(*)::int FROM lessons WHERE published) AS lessons_published,
			(SELECT COUNT(*)::int FROM lessons) AS lessons_total,
			(SELECT COALESCE(ROUND(AVG(best) * 100), 0)::int FROM (
				SELECT MAX(correct_count::numeric / NULLIF(total,0)) AS best FROM quiz_attempts WHERE user_id = ${userId} GROUP BY lesson_id) b) AS avg_best_pct`;
	const [[x], dayRows, [{ today }], [counts]] = await Promise.all([xQ, daysQ, todayQ, countsQ]);
	const days = dayRows.map((r: any) => r.d as string);
	return { xp: x.xp as number, ...levelInfo(x.xp), streak: streakFrom(days, today), activeToday: days[0] === today, ...counts };
}

async function award(userId: string, source: string, ref: string, amount: number) {
	if (amount <= 0) return 0;
	const rows = await sql`
		INSERT INTO xp_events (user_id, source, ref, amount) VALUES (${userId}, ${source}, ${ref}, ${amount})
		ON CONFLICT (user_id, source, ref) DO NOTHING RETURNING amount`;
	return rows.length ? (rows[0].amount as number) : 0;
}

// Checks every achievement rule and grants any newly earned ones. Returns the new ones.
async function checkAchievements(userId: string) {
	const s: any = await stats(userId);
	// A module counts as finished when all 4 of its lessons are published, read and quizzed.
	const mods = await sql`
		SELECT m.position, COUNT(*)::int AS total,
			COUNT(*) FILTER (WHERE l.published)::int AS published,
			COUNT(*) FILTER (WHERE l.published
				AND EXISTS (SELECT 1 FROM lesson_completions lc WHERE lc.lesson_id = l.id AND lc.user_id = ${userId})
				AND EXISTS (SELECT 1 FROM quiz_attempts qa WHERE qa.lesson_id = l.id AND qa.user_id = ${userId}))::int AS done
		FROM lessons l JOIN modules m ON m.id = l.module_id GROUP BY m.position`;
	const [perfect] = await sql`SELECT EXISTS (SELECT 1 FROM quiz_attempts WHERE user_id = ${userId} AND correct_count = total) AS ok`;
	const earned: Record<string, boolean> = {
		first_lesson: s.lessons_completed >= 1,
		first_quiz: s.quiz_attempts >= 1,
		perfect_quiz: perfect.ok,
		first_exercise: s.exercises_submitted >= 1,
		streak_3: s.streak >= 3,
		streak_7: s.streak >= 7,
		level_5: s.level >= 5,
		xp_500: s.xp >= 500,
	};
	for (const m of mods) earned[`module_${m.position}`] = m.published === m.total && m.done === m.total;
	const codes = Object.keys(earned).filter((k) => earned[k]);
	if (!codes.length) return [];
	const fresh = await sql`
		INSERT INTO user_achievements (user_id, achievement_id)
		SELECT ${userId}, a.id FROM achievements a WHERE a.code = ANY(${codes}::text[])
		ON CONFLICT (user_id, achievement_id) DO NOTHING
		RETURNING achievement_id`;
	if (!fresh.length) return [];
	const ids = fresh.map((r: any) => String(r.achievement_id));
	return await sql`SELECT code, title_ru, title_en, icon FROM achievements WHERE id = ANY(${ids}::bigint[])`;
}

// ---------- Profile ----------
app.get("/app-api/profile", async (c) => {
	const user = await ensureUser(c);
	if (!user) return c.json({ user: null });
	// Continue learning: first published lesson not yet fully done (read + quiz)
	const nextQ = sql`
		SELECT l.id, l.title_ru, l.title_en, m.position AS module_position, l.position,
			EXISTS (SELECT 1 FROM lesson_completions lc WHERE lc.lesson_id = l.id AND lc.user_id = ${user.id}) AS read
		FROM lessons l JOIN modules m ON m.id = l.module_id
		WHERE l.published AND NOT (
			EXISTS (SELECT 1 FROM lesson_completions lc WHERE lc.lesson_id = l.id AND lc.user_id = ${user.id})
			AND EXISTS (SELECT 1 FROM quiz_attempts qa WHERE qa.lesson_id = l.id AND qa.user_id = ${user.id}))
		ORDER BY m.position, l.position LIMIT 1`;
	const [s, [next]] = await Promise.all([stats(user.id), nextQ]);
	return c.json({ user, stats: s, next: next ?? null });
});

app.patch("/app-api/profile", async (c) => {
	const user = await ensureUser(c);
	if (!user) return c.json({ ok: false }, 401);
	const b: any = await c.req.json();
	const name = typeof b.display_name === "string" ? b.display_name.trim().slice(0, 40) || null : user.display_name;
	const lang = b.lang === "en" || b.lang === "ru" ? b.lang : user.lang;
	const theme = ["system", "light", "dark"].includes(b.theme) ? b.theme : user.theme;
	const onboarded = typeof b.onboarded === "boolean" ? b.onboarded : user.onboarded;
	const [row] = await sql`
		UPDATE users SET display_name = ${name}, lang = ${lang}, theme = ${theme}, onboarded = ${onboarded}, updated_at = NOW()
		WHERE id = ${user.id} RETURNING id, email, display_name, lang, theme, onboarded`;
	return c.json(row);
});

app.get("/app-api/activity", async (c) => {
	const user = await ensureUser(c);
	if (!user) return c.json([]);
	const rows = await sql`
		SELECT e.id, e.source, e.ref, e.amount, e.created_at, l.title_ru, l.title_en
		FROM xp_events e
		LEFT JOIN lessons l ON l.id::text = split_part(e.ref, ':', 1)
		WHERE e.user_id = ${user.id} ORDER BY e.created_at DESC LIMIT 8`;
	return c.json(rows);
});

// ---------- Academy ----------
app.get("/app-api/academy", async (c) => {
	const user = await ensureUser(c);
	const uid = user?.id ?? "";
	const modulesQ = sql`SELECT id, position, slug, title_ru, title_en, description_ru, description_en, icon FROM modules ORDER BY position`;
	const lessonsQ = sql`
		SELECT l.id, l.module_id, l.position, l.title_ru, l.title_en, l.summary_ru, l.summary_en, l.minutes, l.published,
			EXISTS (SELECT 1 FROM lesson_completions lc WHERE lc.lesson_id = l.id AND lc.user_id = ${uid}) AS read,
			(SELECT MAX(correct_count) FROM quiz_attempts qa WHERE qa.lesson_id = l.id AND qa.user_id = ${uid}) AS best_correct,
			(SELECT COUNT(*)::int FROM quiz_questions qq WHERE qq.lesson_id = l.id) AS question_count,
			COALESCE((SELECT submitted FROM exercise_responses er WHERE er.lesson_id = l.id AND er.user_id = ${uid}), false) AS exercise_submitted
		FROM lessons l ORDER BY l.module_id, l.position`;
	const [modules, lessons] = await Promise.all([modulesQ, lessonsQ]);
	return c.json(modules.map((m: any) => ({ ...m, lessons: lessons.filter((l: any) => l.module_id === m.id) })));
});

app.get("/app-api/lessons/:id", async (c) => {
	const user = await ensureUser(c);
	const uid = user?.id ?? "";
	const id = Number(c.req.param("id"));
	if (!Number.isInteger(id)) return c.json({ error: "not_found" }, 404);
	const [lesson] = await sql`
		SELECT l.id, l.module_id, l.position, l.title_ru, l.title_en, l.summary_ru, l.summary_en, l.minutes, l.published,
			l.body_ru, l.body_en, (l.exercise IS NOT NULL) AS has_exercise,
			m.position AS module_position, m.slug AS module_slug, m.title_ru AS module_title_ru, m.title_en AS module_title_en,
			EXISTS (SELECT 1 FROM lesson_completions lc WHERE lc.lesson_id = l.id AND lc.user_id = ${uid}) AS read,
			(SELECT MAX(correct_count) FROM quiz_attempts qa WHERE qa.lesson_id = l.id AND qa.user_id = ${uid}) AS best_correct,
			(SELECT COUNT(*)::int FROM quiz_questions qq WHERE qq.lesson_id = l.id) AS question_count,
			COALESCE((SELECT submitted FROM exercise_responses er WHERE er.lesson_id = l.id AND er.user_id = ${uid}), false) AS exercise_submitted
		FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.id = ${id}`;
	if (!lesson || !lesson.published) return c.json({ error: "not_found" }, 404);
	const [nav] = await sql`
		WITH ordered AS (
			SELECT l.id, ROW_NUMBER() OVER (ORDER BY m.position, l.position) AS rn
			FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.published)
		SELECT (SELECT id FROM ordered WHERE rn = o.rn - 1) AS prev_id, (SELECT id FROM ordered WHERE rn = o.rn + 1) AS next_id
		FROM ordered o WHERE o.id = ${id}`;
	return c.json({ ...lesson, prev_id: nav?.prev_id ?? null, next_id: nav?.next_id ?? null });
});

app.post("/app-api/lessons/:id/complete", async (c) => {
	const user = await ensureUser(c);
	if (!user) return c.json({ xp: 0, achievements: [] }, 401);
	const id = Number(c.req.param("id"));
	if (!Number.isInteger(id)) return c.json({ error: "not_found" }, 404);
	const [l] = await sql`SELECT id FROM lessons WHERE id = ${id} AND published`;
	if (!l) return c.json({ error: "not_found" }, 404);
	await sql`INSERT INTO lesson_completions (user_id, lesson_id) VALUES (${user.id}, ${id}) ON CONFLICT DO NOTHING`;
	const xp = await award(user.id, "lesson", `${id}`, XP_LESSON);
	const achievements = await checkAchievements(user.id);
	return c.json({ xp, achievements });
});

// ---------- Quiz ----------
app.get("/app-api/lessons/:id/quiz", async (c) => {
	const user = await ensureUser(c);
	const uid = user?.id ?? "";
	const id = Number(c.req.param("id"));
	if (!Number.isInteger(id)) return c.json({ questions: [], attempts: [] });
	const questions = await sql`
		SELECT id, position, question_ru, question_en, options_ru, options_en
		FROM quiz_questions WHERE lesson_id = ${id} ORDER BY position`;
	const attempts = await sql`
		SELECT id, correct_count, total, xp_awarded, created_at FROM quiz_attempts
		WHERE lesson_id = ${id} AND user_id = ${uid} ORDER BY created_at DESC LIMIT 20`;
	return c.json({ questions, attempts });
});

app.post("/app-api/lessons/:id/quiz", async (c) => {
	const user = await ensureUser(c);
	if (!user) return c.json({ error: "no_user" }, 401);
	const id = Number(c.req.param("id"));
	if (!Number.isInteger(id)) return c.json({ error: "no_questions" }, 404);
	const body: any = await c.req.json();
	const answers: Record<string, number> = body.answers ?? {};
	const questions = await sql`
		SELECT id, correct_index, explanation_ru, explanation_en FROM quiz_questions WHERE lesson_id = ${id} ORDER BY position`;
	if (!questions.length) return c.json({ error: "no_questions" }, 404);
	const results = questions.map((q: any) => {
		const chosen = Number.isInteger(answers[q.id]) ? answers[q.id] : null;
		return {
			question_id: q.id,
			chosen,
			correct_index: q.correct_index,
			correct: chosen === q.correct_index,
			explanation_ru: q.explanation_ru,
			explanation_en: q.explanation_en,
		};
	});
	const correct = results.filter((r: any) => r.correct).length;
	const [prev] = await sql`SELECT COALESCE(MAX(correct_count), 0)::int AS best FROM quiz_attempts WHERE user_id = ${user.id} AND lesson_id = ${id}`;
	let xp = 0;
	if (correct > prev.best) xp = await award(user.id, "quiz", `${id}:${correct}`, (correct - prev.best) * XP_PER_CORRECT);
	const [attempt] = await sql`
		INSERT INTO quiz_attempts (user_id, lesson_id, correct_count, total, answers, xp_awarded)
		VALUES (${user.id}, ${id}, ${correct}, ${questions.length}, ${JSON.stringify(answers)}::jsonb, ${xp})
		RETURNING id, created_at`;
	const achievements = await checkAchievements(user.id);
	return c.json({ attempt_id: attempt.id, correct, total: questions.length, previous_best: prev.best, xp, results, achievements });
});

// ---------- Exercise ----------
app.get("/app-api/lessons/:id/exercise", async (c) => {
	const user = await ensureUser(c);
	const uid = user?.id ?? "";
	const id = Number(c.req.param("id"));
	if (!Number.isInteger(id)) return c.json({ error: "not_found" }, 404);
	const [l] = await sql`SELECT id, title_ru, title_en, exercise FROM lessons WHERE id = ${id} AND published`;
	if (!l || !l.exercise) return c.json({ error: "not_found" }, 404);
	const [resp] = await sql`
		SELECT answers, submitted, updated_at FROM exercise_responses WHERE lesson_id = ${id} AND user_id = ${uid}`;
	return c.json({ lesson_id: l.id, title_ru: l.title_ru, title_en: l.title_en, exercise: l.exercise, response: resp ?? null });
});

app.put("/app-api/lessons/:id/exercise", async (c) => {
	const user = await ensureUser(c);
	if (!user) return c.json({ error: "no_user" }, 401);
	const id = Number(c.req.param("id"));
	if (!Number.isInteger(id)) return c.json({ error: "not_found" }, 404);
	const body: any = await c.req.json();
	const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
	const submit = body.submit === true;
	const [l] = await sql`SELECT id FROM lessons WHERE id = ${id} AND published AND exercise IS NOT NULL`;
	if (!l) return c.json({ error: "not_found" }, 404);
	const [row] = await sql`
		INSERT INTO exercise_responses (user_id, lesson_id, answers, submitted)
		VALUES (${user.id}, ${id}, ${JSON.stringify(answers)}::jsonb, ${submit})
		ON CONFLICT (user_id, lesson_id) DO UPDATE SET answers = EXCLUDED.answers,
			submitted = exercise_responses.submitted OR EXCLUDED.submitted, updated_at = NOW()
		RETURNING answers, submitted, updated_at`;
	let xp = 0;
	let achievements: any[] = [];
	if (submit) {
		xp = await award(user.id, "exercise", `${id}`, XP_EXERCISE);
		achievements = await checkAchievements(user.id);
	}
	return c.json({ response: row, xp, achievements });
});

// ---------- Achievements ----------
app.get("/app-api/achievements", async (c) => {
	const user = await ensureUser(c);
	const uid = user?.id ?? "";
	if (user) await checkAchievements(uid);
	const rows = await sql`
		SELECT a.id, a.code, a.title_ru, a.title_en, a.description_ru, a.description_en, a.icon, ua.created_at AS earned_at
		FROM achievements a LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.user_id = ${uid}
		ORDER BY a.position`;
	return c.json(rows);
});

registerAssistant(app, ensureUser);

app.get("/app-api/health", async (c) => {
	// Region info helps pick the right Vercel region (no secrets here).
	let dbHost = "";
	try {
		dbHost = new URL(process.env.DATABASE_URL ?? "").hostname.split(".")[0];
	} catch {}
	const t0 = Date.now();
	await sql`SELECT 1`;
	const first = Date.now() - t0;
	const t1 = Date.now();
	await sql`SELECT 1`;
	return c.json({ ok: true, fn: process.env.VERCEL_REGION ?? "", db: dbHost, dbFirstMs: first, dbPingMs: Date.now() - t1 });
});

app.onError((err, c) => {
	console.error(err);
	return c.json({ error: "server_error" }, 500);
});

export default app;

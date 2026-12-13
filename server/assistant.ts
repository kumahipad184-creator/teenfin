// TeenFin AI assistant: answers questions about money and the lessons.
// Works with Google Gemini (GEMINI_API_KEY, free tier) or Anthropic Claude
// (ANTHROPIC_API_KEY). Each user gets a daily message limit.
import type { Hono } from "hono";
import { sql } from "./db.js";

const DAILY_LIMIT = Number(process.env.ASSISTANT_DAILY_LIMIT ?? 40);
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY = 12;
const TZ = "Asia/Almaty";

type Msg = { role: "user" | "assistant"; content: string };

function provider(): "gemini" | "anthropic" | null {
	if (process.env.ANTHROPIC_API_KEY) return "anthropic";
	if (process.env.GEMINI_API_KEY) return "gemini";
	return null;
}

let tableReady: Promise<unknown> | null = null;
function ensureTable() {
	tableReady ??= sql`
		CREATE TABLE IF NOT EXISTS ai_usage (
			user_id text NOT NULL REFERENCES users(id),
			day date NOT NULL,
			count integer NOT NULL DEFAULT 0,
			PRIMARY KEY (user_id, day)
		)`
		.then(() => sql`ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY`)
		.catch((e) => {
			tableReady = null;
			throw e;
		});
	return tableReady;
}

async function usedToday(userId: string): Promise<number> {
	await ensureTable();
	const [row] = await sql`
		SELECT count FROM ai_usage WHERE user_id = ${userId} AND day = (NOW() AT TIME ZONE ${TZ})::date`;
	return row ? Number(row.count) : 0;
}

async function countMessage(userId: string) {
	await sql`
		INSERT INTO ai_usage (user_id, day, count) VALUES (${userId}, (NOW() AT TIME ZONE ${TZ})::date, 1)
		ON CONFLICT (user_id, day) DO UPDATE SET count = ai_usage.count + 1`;
}

async function systemPrompt(lang: "ru" | "en", name: string | null, lessonId: number | null) {
	const lessons = await sql`
		SELECT l.id, m.position AS mpos, l.position, l.title_ru, l.title_en, l.published
		FROM lessons l JOIN modules m ON m.id = l.module_id ORDER BY m.position, l.position`;
	const catalog = lessons
		.map((l: any) => `- ${l.mpos}.${l.position} ${lang === "en" ? l.title_en : l.title_ru}${l.published ? ` (/lesson/${l.id})` : " (coming soon)"}`)
		.join("\n");

	let lessonContext = "";
	if (lessonId) {
		const [l] = await sql`SELECT title_ru, title_en, body_ru, body_en FROM lessons WHERE id = ${lessonId} AND published`;
		if (l) {
			const body = String((lang === "en" ? l.body_en : l.body_ru) ?? "").slice(0, 7000);
			lessonContext = `\n\nThe student is now on the lesson "${lang === "en" ? l.title_en : l.title_ru}". Lesson text (use it as the main source when relevant):\n"""\n${body}\n"""`;
		}
	}

	return `You are the TeenFin assistant — a friendly financial-literacy tutor inside TeenFin, a learning app for teenagers aged 13–18 in Kazakhstan.
${name ? `The student's name is ${name}.` : ""}
Reply in ${lang === "en" ? "English" : "Russian"} unless the student clearly writes in another language (Kazakh is fine too).

How to answer:
- Short and clear: usually 2–6 sentences or a short list. Simple words, no jargon without explaining it.
- Use examples in tenge (₸) and situations from a teenager's life in Kazakhstan: pocket money, part-time work, school, friends.
- When you calculate, show the arithmetic step by step.
- When a topic is covered by a TeenFin lesson, mention the lesson so the student can read it.
- Encourage thinking: for exercises, give hints and explain the method instead of just giving the final answer.
- Formatting: plain text, short paragraphs, "- " for lists, **bold** for key terms. No headings, no tables.

Boundaries:
- Teach concepts; do not recommend specific stocks, crypto coins, banks, apps or products to buy, and never promise returns.
- Never ask for and never accept card numbers, CVV, passwords, SMS codes or ID numbers. If the student shares them, tell them to delete the message and never share such data.
- If something sounds like a scam (a "guaranteed income", a request for a code, pressure to hurry), explain the warning signs and advise talking to parents and the bank.
- For anything about loans, debts or big money decisions, remind them to involve a parent or trusted adult.
- If the student seems upset, unsafe, or mentions harm, respond kindly and encourage them to talk to a parent, teacher or another trusted adult right away.
- Stay on money, finance, the lessons and study skills. For unrelated requests (homework in other subjects, games, etc.), politely steer back to finance in one sentence.

TeenFin lessons:
${catalog}${lessonContext}`;
}

async function callGemini(system: string, messages: Msg[]): Promise<string> {
	const key = process.env.GEMINI_API_KEY!;
	const models = [process.env.GEMINI_MODEL, "gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"].filter(
		(m, i, a): m is string => !!m && a.indexOf(m) === i,
	);
	let lastError = "";
	for (const model of models) {
		const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
			method: "POST",
			headers: { "content-type": "application/json", "x-goog-api-key": key },
			body: JSON.stringify({
				systemInstruction: { parts: [{ text: system }] },
				contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
				generationConfig: { maxOutputTokens: 1024, temperature: 0.6 },
			}),
		});
		if (r.status === 404) {
			lastError = `model ${model} not found`;
			continue;
		}
		const data: any = await r.json().catch(() => ({}));
		if (!r.ok) throw new Error(`gemini ${r.status}: ${data?.error?.message ?? ""}`);
		const text = (data?.candidates?.[0]?.content?.parts ?? [])
			.filter((p: any) => !p.thought)
			.map((p: any) => p.text ?? "")
			.join("")
			.trim();
		if (!text) throw new Error("gemini: empty reply");
		return text;
	}
	throw new Error(`gemini: ${lastError}`);
}

async function callAnthropic(system: string, messages: Msg[]): Promise<string> {
	const r = await fetch("https://api.anthropic.com/v1/messages", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			"x-api-key": process.env.ANTHROPIC_API_KEY!,
			"anthropic-version": "2023-06-01",
		},
		body: JSON.stringify({
			model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5",
			max_tokens: 1024,
			system,
			messages: messages.map((m) => ({ role: m.role, content: m.content })),
		}),
	});
	const data: any = await r.json().catch(() => ({}));
	if (!r.ok) throw new Error(`anthropic ${r.status}: ${data?.error?.message ?? ""}`);
	const text = (data?.content ?? [])
		.filter((b: any) => b.type === "text")
		.map((b: any) => b.text)
		.join("")
		.trim();
	if (!text) throw new Error("anthropic: empty reply");
	return text;
}

export function registerAssistant(app: Hono, ensureUser: (c: any) => Promise<{ id: string; display_name: string | null; lang: "ru" | "en" } | null>) {
	app.get("/app-api/assistant/status", async (c) => {
		const user = await ensureUser(c);
		if (!user) return c.json({ enabled: false, remaining: 0, limit: DAILY_LIMIT });
		const enabled = provider() !== null;
		const used = enabled ? await usedToday(user.id) : 0;
		return c.json({ enabled, remaining: Math.max(0, DAILY_LIMIT - used), limit: DAILY_LIMIT });
	});

	app.post("/app-api/assistant", async (c) => {
		const user = await ensureUser(c);
		if (!user) return c.json({ error: "no_user" }, 401);
		const p = provider();
		if (!p) return c.json({ error: "not_configured" }, 503);

		const body: any = await c.req.json().catch(() => ({}));
		const lang: "ru" | "en" = body.lang === "en" ? "en" : body.lang === "ru" ? "ru" : user.lang;
		const lessonId = Number.isInteger(Number(body.lessonId)) && Number(body.lessonId) > 0 ? Number(body.lessonId) : null;
		const raw: any[] = Array.isArray(body.messages) ? body.messages : [];
		const messages: Msg[] = raw
			.filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m?.content === "string" && m.content.trim())
			.map((m) => ({ role: m.role, content: String(m.content).slice(0, MAX_MESSAGE_CHARS) }))
			.slice(-MAX_HISTORY);
		while (messages.length && messages[0].role !== "user") messages.shift();
		if (!messages.length || messages[messages.length - 1].role !== "user") return c.json({ error: "bad_request" }, 400);

		const used = await usedToday(user.id);
		if (used >= DAILY_LIMIT) return c.json({ error: "limit", remaining: 0 }, 429);

		try {
			const system = await systemPrompt(lang, user.display_name, lessonId);
			const reply = p === "anthropic" ? await callAnthropic(system, messages) : await callGemini(system, messages);
			await countMessage(user.id);
			return c.json({ reply, remaining: Math.max(0, DAILY_LIMIT - used - 1) });
		} catch (e) {
			console.error("assistant error", e);
			return c.json({ error: "ai_failed" }, 502);
		}
	});
}

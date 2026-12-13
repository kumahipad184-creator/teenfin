// AI assistant: a floating button that opens a chat about money and the lessons.
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Sparkles, X, SendHorizontal, RotateCcw } from "lucide-react";
import { cn } from "@glide/cn";
import { useI18n } from "../lib/i18n";
import { haptic } from "./Haptic";

type Msg = { role: "user" | "assistant"; content: string };
type Status = { enabled: boolean; remaining: number; limit: number };

const STORE_KEY = "teenfin.assistant";

function loadHistory(): Msg[] {
	try {
		const v = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "[]");
		return Array.isArray(v) ? v.slice(-30) : [];
	} catch {
		return [];
	}
}

function inline(text: string, key: string): React.ReactNode[] {
	return text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
		p.startsWith("**") && p.endsWith("**") ? (
			<strong key={`${key}-${i}`} className="font-semibold">
				{p.slice(2, -2)}
			</strong>
		) : (
			<React.Fragment key={`${key}-${i}`}>{p}</React.Fragment>
		),
	);
}

/** Small, safe formatter for replies: paragraphs, "- " / "1." lists and **bold**. */
function Reply({ text }: { text: string }) {
	const blocks: React.ReactNode[] = [];
	const lines = text.replace(/\r/g, "").split("\n");
	let i = 0;
	let k = 0;
	while (i < lines.length) {
		const line = lines[i].trim();
		if (!line) {
			i++;
			continue;
		}
		if (/^([-*•]|\d+[.)])\s+/.test(line)) {
			const items: string[] = [];
			while (i < lines.length && /^([-*•]|\d+[.)])\s+/.test(lines[i].trim())) items.push(lines[i++].trim().replace(/^([-*•]|\d+[.)])\s+/, ""));
			blocks.push(
				<ul key={k++} className="space-y-1">
					{items.map((it, j) => (
						<li key={j} className="flex gap-2">
							<span className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
							<span className="min-w-0">{inline(it.replace(/^#+\s*/, ""), `l${k}-${j}`)}</span>
						</li>
					))}
				</ul>,
			);
			continue;
		}
		const buf: string[] = [];
		while (i < lines.length && lines[i].trim() && !/^([-*•]|\d+[.)])\s+/.test(lines[i].trim())) buf.push(lines[i++].trim().replace(/^#+\s*/, ""));
		blocks.push(<p key={k++}>{inline(buf.join(" "), `p${k}`)}</p>);
	}
	return <div className="space-y-2">{blocks}</div>;
}

export function Assistant() {
	const { t, lang } = useI18n();
	const qc = useQueryClient();
	const location = useLocation();
	const lessonMatch = location.pathname.match(/^\/lesson\/(\d+)/);
	const lessonId = lessonMatch ? lessonMatch[1] : null;
	// On the quiz page the "Submit answers" bar sits at the bottom on phones: lift the button above it.
	const liftOnPhone = /\/quiz$/.test(location.pathname);

	const [open, setOpen] = useState(false);
	const [messages, setMessages] = useState<Msg[]>(loadHistory);
	const [input, setInput] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLTextAreaElement>(null);

	const { data: status } = useQuery<Status>({
		queryKey: ["assistant-status"],
		enabled: open,
		queryFn: () => fetch("/app-api/assistant/status").then((r) => r.json()),
	});

	useEffect(() => {
		try {
			sessionStorage.setItem(STORE_KEY, JSON.stringify(messages.slice(-30)));
		} catch {
			/* ignore */
		}
		listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
	}, [messages, busy]);

	useEffect(() => {
		if (open) setTimeout(() => inputRef.current?.focus(), 50);
	}, [open]);

	const send = async (text: string) => {
		const content = text.trim().slice(0, 1000);
		if (!content || busy) return;
		const next: Msg[] = [...messages, { role: "user", content }];
		setMessages(next);
		setInput("");
		setError(null);
		setBusy(true);
		try {
			const r = await fetch("/app-api/assistant", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ messages: next.slice(-12), lessonId, lang }),
			});
			const data = await r.json().catch(() => ({}));
			if (r.status === 429) setError(t("ai_limit"));
			else if (r.status === 503) setError(t("ai_not_configured"));
			else if (!r.ok || !data.reply) setError(t("ai_error"));
			else {
				setMessages([...next, { role: "assistant", content: data.reply }]);
				haptic("light");
			}
			qc.setQueryData<Status>(["assistant-status"], (s) => (s && typeof data.remaining === "number" ? { ...s, remaining: data.remaining } : s));
		} catch {
			setError(t("ai_error"));
		} finally {
			setBusy(false);
		}
	};

	const suggestions = lessonId
		? [t("ai_s_lesson_explain"), t("ai_s_lesson_example"), t("ai_s_lesson_quiz")]
		: [t("ai_s_save"), t("ai_s_budget"), t("ai_s_scam")];

	return (
		<>
			{!open && (
				<button
					type="button"
					onClick={() => {
						haptic("light");
						setOpen(true);
					}}
					className={cn(
						"fixed right-4 z-40",
						liftOnPhone ? "bottom-[calc(10rem+env(safe-area-inset-bottom))]" : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]",
					) + " " + "flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-fg shadow-xl transition-transform hover:scale-105 md:bottom-6 md:right-6"}
					aria-label={t("ai_title")}
				>
					<Sparkles className="size-5" />
					<span className="hidden sm:inline">{t("ai_button")}</span>
				</button>
			)}

			{open && (
				<div
					role="dialog"
					aria-label={t("ai_title")}
					className="fixed inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] top-20 z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-raised text-primary shadow-xl md:inset-x-auto md:bottom-6 md:right-6 md:top-auto md:h-[min(600px,calc(100dvh-7rem))] md:w-[400px]"
				>
					<div className="flex items-center gap-3 border-b border-border-weak px-4 py-3">
						<span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
							<Sparkles className="size-5" />
						</span>
						<div className="min-w-0 flex-1">
							<p className="text-sm font-semibold">{t("ai_title")}</p>
							<p className="truncate text-xs text-tertiary">
								{status?.enabled ? `${t("ai_left")}: ${status.remaining}/${status.limit}` : t("ai_subtitle")}
							</p>
						</div>
						{messages.length > 0 && (
							<button
								type="button"
								onClick={() => {
									setMessages([]);
									setError(null);
								}}
								className="rounded-lg p-2 text-tertiary hover:bg-inset hover:text-primary"
								aria-label={t("ai_new_chat")}
								title={t("ai_new_chat")}
							>
								<RotateCcw className="size-4" />
							</button>
						)}
						<button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-tertiary hover:bg-inset hover:text-primary" aria-label={t("ai_close")}>
							<X className="size-5" />
						</button>
					</div>

					<div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm leading-6">
						{messages.length === 0 && (
							<div className="space-y-3">
								<p className="text-secondary">{lessonId ? t("ai_hello_lesson") : t("ai_hello")}</p>
								<div className="flex flex-col items-start gap-2">
									{suggestions.map((s) => (
										<button
											key={s}
											type="button"
											onClick={() => send(s)}
											disabled={busy || status?.enabled === false}
											className="rounded-xl border border-border px-3 py-2 text-left text-sm transition-colors hover:border-accent hover:bg-accent-soft disabled:opacity-50"
										>
											{s}
										</button>
									))}
								</div>
							</div>
						)}
						{messages.map((m, i) =>
							m.role === "user" ? (
								<div key={i} className="flex justify-end">
									<div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-3 py-2 text-accent-fg">{m.content}</div>
								</div>
							) : (
								<div key={i} className="flex justify-start">
									<div className="max-w-[90%] rounded-2xl rounded-bl-md bg-inset px-3 py-2">
										<Reply text={m.content} />
									</div>
								</div>
							),
						)}
						{busy && (
							<div className="flex justify-start">
								<div className="flex gap-1 rounded-2xl rounded-bl-md bg-inset px-3 py-3" aria-label="…">
									{[0, 1, 2].map((d) => (
										<span key={d} className="size-1.5 animate-bounce rounded-full bg-tertiary" style={{ animationDelay: `${d * 150}ms` }} />
									))}
								</div>
							</div>
						)}
						{(error || status?.enabled === false) && (
							<p className="rounded-xl bg-error-weak px-3 py-2 text-sm text-error-ink">{error ?? t("ai_not_configured")}</p>
						)}
					</div>

					<form
						onSubmit={(e) => {
							e.preventDefault();
							send(input);
						}}
						className="border-t border-border-weak p-3"
					>
						<div className="flex items-end gap-2">
							<textarea
								ref={inputRef}
								value={input}
								onChange={(e) => setInput(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter" && !e.shiftKey) {
										e.preventDefault();
										send(input);
									}
								}}
								rows={1}
								maxLength={1000}
								placeholder={t("ai_placeholder")}
								className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-border bg-inset px-3 py-2 text-sm placeholder:text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
							/>
							<button
								type="submit"
								disabled={busy || !input.trim() || status?.enabled === false}
								className={cn(
									"flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-fg transition-opacity",
									"disabled:opacity-40",
								)}
								aria-label={t("ai_send")}
							>
								<SendHorizontal className="size-4" />
							</button>
						</div>
						<p className="mt-2 text-[11px] leading-4 text-tertiary">{t("ai_disclaimer")}</p>
					</form>
				</div>
			)}
		</>
	);
}

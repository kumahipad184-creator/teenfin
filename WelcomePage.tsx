import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, ListChecks, Trophy } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Label } from "../components/Label";
import { toast } from "../components/Toast";
import { useI18n, type Lang } from "../lib/i18n";
import { send, type Profile } from "../lib/api";
import { Logo } from "../lib/ui";

export default function WelcomePage({ user, onLang }: { user: Profile; onLang: (l: Lang) => void }) {
	const { t, lang } = useI18n();
	const qc = useQueryClient();
	const [name, setName] = useState(user.display_name ?? "");
	const [busy, setBusy] = useState(false);

	const start = async (e: React.FormEvent) => {
		e.preventDefault();
		setBusy(true);
		try {
			await send("/app-api/profile", "PATCH", { display_name: name, lang, onboarded: true });
			await qc.invalidateQueries({ queryKey: ["profile"] });
		} catch {
			toast.error(t("error_generic"));
			setBusy(false);
		}
	};

	const points = [
		{ icon: BookOpen, text: t("welcome_point1") },
		{ icon: ListChecks, text: t("welcome_point2") },
		{ icon: Trophy, text: t("welcome_point3") },
	];

	return (
		<div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
			<div className="w-full max-w-md">
				<div className="mb-8 flex items-center justify-between">
					<Logo />
					<LangToggle lang={lang} onLang={onLang} />
				</div>
				<h1 className="text-3xl font-semibold tracking-tight">{t("welcome_title")}</h1>
				<p className="mt-3 text-base leading-7 text-secondary">{t("welcome_sub")}</p>
				<ul className="mt-6 space-y-3">
					{points.map((p, i) => (
						<li key={i} className="flex items-center gap-3 text-sm">
							<span className="flex size-8 items-center justify-center rounded-lg bg-accent-soft text-accent-ink">
								<p.icon className="size-4" />
							</span>
							{p.text}
						</li>
					))}
				</ul>
				<form onSubmit={start} className="mt-8 space-y-3 rounded-2xl border border-border bg-surface p-5">
					<div className="space-y-2">
						<Label htmlFor="name">{t("your_name")}</Label>
						<Input id="name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} autoFocus />
					</div>
					<Button type="submit" variant="primary" className="w-full" isLoading={busy} disabled={!name.trim()}>
						{t("lets_go")}
					</Button>
					<p className="text-xs leading-5 text-tertiary">{t("privacy_note")}</p>
				</form>
			</div>
		</div>
	);
}

export function LangToggle({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
	return (
		<div className="flex rounded-full bg-inset p-0.5 text-xs font-semibold">
			{(["ru", "en"] as Lang[]).map((l) => (
				<button
					key={l}
					type="button"
					onClick={() => onLang(l)}
					aria-pressed={lang === l}
					className={`rounded-full px-3 py-1 uppercase ${lang === l ? "bg-surface text-primary shadow-sm" : "text-tertiary"}`}
				>
					{l === "ru" ? "Русский" : "English"}
				</button>
			))}
		</div>
	);
}

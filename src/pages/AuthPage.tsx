import React, { useState } from "react";
import { BookOpen, ListChecks, Trophy } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Label } from "../components/Label";
import { useI18n, type Lang } from "../lib/i18n";
import { supabase, authConfigured } from "../lib/auth";
import { Logo } from "../lib/ui";
import { LangToggle } from "./WelcomePage";

const GOOGLE_ENABLED = import.meta.env.VITE_ENABLE_GOOGLE === "true";

function GoogleMark() {
	return (
		<svg viewBox="0 0 24 24" className="size-4" aria-hidden>
			<path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 12s4.3 9.7 9.6 9.7c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
		</svg>
	);
}

export default function AuthPage({ onLang }: { onLang: (l: Lang) => void }) {
	const { t, lang } = useI18n();
	const [mode, setMode] = useState<"signin" | "signup">("signin");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	const submit = async (e: React.FormEvent) => {
		e.preventDefault();
		setBusy(true);
		setError(null);
		setNotice(null);
		try {
			if (mode === "signin") {
				const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
				if (error) setError(t("auth_bad_login"));
			} else {
				const { data, error } = await supabase.auth.signUp({
					email: email.trim(),
					password,
					options: { emailRedirectTo: window.location.origin },
				});
				if (error) setError(error.message);
				else if (!data.session) setNotice(t("auth_check_email"));
			}
		} catch {
			setError(t("error_generic"));
		} finally {
			setBusy(false);
		}
	};

	const google = async () => {
		await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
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
				<h1 className="text-3xl font-semibold tracking-tight">{mode === "signin" ? t("auth_signin_title") : t("auth_signup_title")}</h1>
				<p className="mt-3 text-base leading-7 text-secondary">{t("auth_sub")}</p>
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

				<div className="mt-8 space-y-4 rounded-2xl border border-border bg-surface p-5">
					{!authConfigured && (
						<p className="rounded-xl bg-error-weak px-3 py-2 text-sm text-error-ink">
							Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
						</p>
					)}
					{GOOGLE_ENABLED && (
						<>
							<Button variant="tertiary" size="lg" className="w-full" onClick={google}>
								<GoogleMark /> {t("auth_google")}
							</Button>
							<div className="flex items-center gap-3 text-xs text-tertiary">
								<span className="h-px flex-1 bg-border" />
								{t("auth_or")}
								<span className="h-px flex-1 bg-border" />
							</div>
						</>
					)}
					<form onSubmit={submit} className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="email">{t("email")}</Label>
							<Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
						</div>
						<div className="space-y-2">
							<Label htmlFor="password">{t("auth_password")}</Label>
							<Input
								id="password"
								type="password"
								autoComplete={mode === "signin" ? "current-password" : "new-password"}
								required
								minLength={6}
								value={password}
								onChange={(e) => setPassword(e.target.value)}
							/>
							{mode === "signup" && <p className="text-xs text-tertiary">{t("auth_password_hint")}</p>}
						</div>
						{error && <p className="text-sm text-error-ink">{error}</p>}
						{notice && <p className="rounded-xl bg-success-weak px-3 py-2 text-sm text-success-ink">{notice}</p>}
						<Button type="submit" variant="primary" size="lg" className="w-full" isLoading={busy}>
							{mode === "signin" ? t("auth_signin") : t("auth_signup")}
						</Button>
					</form>
					<p className="text-center text-sm text-secondary">
						{mode === "signin" ? t("auth_no_account") : t("auth_have_account")}{" "}
						<button
							type="button"
							className="font-semibold text-accent-ink hover:underline"
							onClick={() => {
								setMode(mode === "signin" ? "signup" : "signin");
								setError(null);
								setNotice(null);
							}}
						>
							{mode === "signin" ? t("auth_signup") : t("auth_signin")}
						</button>
					</p>
				</div>
				<p className="mt-4 text-xs leading-5 text-tertiary">{t("privacy_note")}</p>
			</div>
		</div>
	);
}

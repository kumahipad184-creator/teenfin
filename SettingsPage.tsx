import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Label } from "../components/Label";
import { RadioGroup, RadioGroupItem } from "../components/RadioGroup";
import { toast } from "../components/Toast";
import { useI18n, type Lang } from "../lib/i18n";
import { useProfile, send } from "../lib/api";
import { signOut } from "../lib/auth";

export default function SettingsPage() {
	const { t, setLang } = useI18n();
	const qc = useQueryClient();
	const { data } = useProfile();
	const user = data?.user;
	const [name, setName] = useState("");
	const [lang, setLangLocal] = useState<Lang>("ru");
	const [theme, setTheme] = useState("system");
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		if (user) {
			setName(user.display_name ?? "");
			setLangLocal(user.lang);
			setTheme(user.theme);
		}
	}, [user?.id]);

	const save = async (e: React.FormEvent) => {
		e.preventDefault();
		setBusy(true);
		try {
			await send("/app-api/profile", "PATCH", { display_name: name, lang, theme });
			setLang(lang);
			await qc.invalidateQueries({ queryKey: ["profile"] });
			toast.success(lang === "ru" ? "Сохранено" : "Saved");
		} catch {
			toast.error(t("error_generic"));
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className="mx-auto max-w-xl px-4 py-6 md:px-8 md:py-10">
			<Link to="/profile" className="inline-flex items-center gap-1 text-sm text-secondary hover:text-primary">
				<ChevronLeft className="size-4" /> {t("nav_profile")}
			</Link>
			<h1 className="mt-3 text-2xl font-semibold tracking-tight">{t("settings_title")}</h1>

			<form onSubmit={save} className="mt-6 space-y-6 rounded-2xl border border-border bg-surface p-5">
				<div className="space-y-2">
					<Label htmlFor="name">{t("display_name")}</Label>
					<Input id="name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
					<p className="text-xs text-tertiary">{t("display_name_hint")}</p>
				</div>
				<div className="space-y-2">
					<Label>{t("email")}</Label>
					<p className="text-sm text-secondary">{user?.email}</p>
				</div>
				<div className="space-y-3">
					<Label>{t("language")}</Label>
					<RadioGroup value={lang} onValueChange={(v: string) => setLangLocal(v as Lang)}>
						{[
							{ v: "ru", l: "Русский" },
							{ v: "en", l: "English" },
						].map((o) => (
							<div key={o.v} className="flex items-center gap-2">
								<RadioGroupItem value={o.v} id={`lang-${o.v}`} />
								<Label htmlFor={`lang-${o.v}`}>{o.l}</Label>
							</div>
						))}
					</RadioGroup>
				</div>
				<div className="space-y-3">
					<Label>{t("theme")}</Label>
					<RadioGroup value={theme} onValueChange={setTheme}>
						{[
							{ v: "system", l: t("theme_system") },
							{ v: "light", l: t("theme_light") },
							{ v: "dark", l: t("theme_dark") },
						].map((o) => (
							<div key={o.v} className="flex items-center gap-2">
								<RadioGroupItem value={o.v} id={`theme-${o.v}`} />
								<Label htmlFor={`theme-${o.v}`}>{o.l}</Label>
							</div>
						))}
					</RadioGroup>
				</div>
				<Button type="submit" variant="primary" isLoading={busy}>
					{t("save")}
				</Button>
			</form>

			<Button variant="ghost-destructive" className="mt-4" onClick={() => signOut()}>
				<LogOut className="size-4" /> {t("auth_sign_out")}
			</Button>

			<p className="mt-6 flex gap-2 text-xs leading-5 text-tertiary">
				<ShieldCheck className="size-4 shrink-0" />
				{t("privacy_note")}
			</p>
		</div>
	);
}

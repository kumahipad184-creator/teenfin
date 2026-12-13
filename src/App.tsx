import React, { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Toaster } from "./components/Toast";
import { Shell } from "./components/Shell";
import { LangProvider, type Lang } from "./lib/i18n";
import { useProfile, send, get } from "./lib/api";
import { useSession } from "./lib/auth";
import { Skeleton, scrollPageTop } from "./lib/ui";
import DashboardPage from "./pages/DashboardPage";
const AcademyPage = React.lazy(() => import("./pages/AcademyPage"));
const ModulePage = React.lazy(() => import("./pages/ModulePage"));
const LessonPage = React.lazy(() => import("./pages/LessonPage"));
const QuizPage = React.lazy(() => import("./pages/QuizPage"));
const ExercisePage = React.lazy(() => import("./pages/ExercisePage"));
const AchievementsPage = React.lazy(() => import("./pages/AchievementsPage"));
const ProfilePage = React.lazy(() => import("./pages/ProfilePage"));
const SettingsPage = React.lazy(() => import("./pages/SettingsPage"));
import WelcomePage from "./pages/WelcomePage";
import AuthPage from "./pages/AuthPage";

function applyTheme(_theme?: string) {
	// The site always uses the light pink theme.
	document.documentElement.dataset.scheme = "light";
}

function ScrollTop() {
	const { pathname } = useLocation();
	useEffect(() => {
		scrollPageTop();
	}, [pathname]);
	return null;
}

function Loading() {
	return (
		<div className="mx-auto max-w-5xl space-y-4 px-4 py-10">
			<Skeleton className="h-8 w-48" />
			<Skeleton className="h-40 w-full" />
			<Skeleton className="h-24 w-full" />
		</div>
	);
}

const LANG_KEY = "teenfin.lang";
function savedLang(): Lang | null {
	try {
		const v = localStorage.getItem(LANG_KEY);
		return v === "ru" || v === "en" ? v : null;
	} catch {
		return null;
	}
}

function SignedIn({ langOverride, setLangOverride }: { langOverride: Lang | null; setLangOverride: (l: Lang) => void }) {
	const qc = useQueryClient();
	const { data, isLoading, isError } = useProfile();
	const user = data?.user ?? null;
	const lang: Lang = langOverride ?? user?.lang ?? "ru";

	useEffect(() => {
		if (user) applyTheme(user.theme);
	}, [user?.theme]);

	// Warm up the other tabs in the background so they open instantly.
	const userId = user?.id;
	useEffect(() => {
		if (!userId) return;
		const t = window.setTimeout(() => {
			qc.prefetchQuery({ queryKey: ["academy"], queryFn: () => get("/app-api/academy") });
			qc.prefetchQuery({ queryKey: ["achievements"], queryFn: () => get("/app-api/achievements") });
			import("./pages/AcademyPage");
			import("./pages/LessonPage");
			import("./pages/AchievementsPage");
			import("./pages/ProfilePage");
		}, 800);
		return () => window.clearTimeout(t);
	}, [userId]);

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);

	const setLang = async (l: Lang) => {
		setLangOverride(l);
		try {
			await send("/app-api/profile", "PATCH", { lang: l });
			qc.invalidateQueries({ queryKey: ["profile"] });
		} catch {
			/* keep the local choice */
		}
	};

	if (isError) {
		return (
			<div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-secondary">
				{lang === "ru" ? "Не удалось связаться с сервером. Обнови страницу." : "Couldn't reach the server. Please refresh the page."}
			</div>
		);
	}
	if (isLoading || !data) return <Loading />;

	return (
		<LangProvider lang={lang} setLang={setLang}>
			{user && !user.onboarded ? (
				<WelcomePage user={user} onLang={setLang} />
			) : (
				<Shell stats={data.stats} next={data.next} onLang={setLang}>
					<ScrollTop />
					<React.Suspense fallback={<Loading />}>
					<Routes>
						<Route path="/" element={<DashboardPage />} />
						<Route path="/academy" element={<AcademyPage />} />
						<Route path="/academy/:slug" element={<ModulePage />} />
						<Route path="/lesson/:id" element={<LessonPage />} />
						<Route path="/lesson/:id/quiz" element={<QuizPage />} />
						<Route path="/lesson/:id/exercise" element={<ExercisePage />} />
						<Route path="/achievements" element={<AchievementsPage />} />
						<Route path="/profile" element={<ProfilePage />} />
						<Route path="/settings" element={<SettingsPage />} />
						<Route path="*" element={<DashboardPage />} />
					</Routes>
					</React.Suspense>
				</Shell>
			)}
		</LangProvider>
	);
}

function Root() {
	const session = useSession();
	const qc = useQueryClient();
	const [langOverride, setLangOverrideState] = useState<Lang | null>(savedLang);
	const setLangOverride = (l: Lang) => {
		setLangOverrideState(l);
		try {
			localStorage.setItem(LANG_KEY, l);
		} catch {
			/* ignore */
		}
	};

	// A different person signed in (or out): drop every cached answer.
	const userId = session?.user.id ?? null;
	useEffect(() => {
		qc.clear();
	}, [userId]);

	useEffect(() => {
		if (!session) applyTheme("system");
	}, [session]);

	if (session === undefined) return <Loading />;
	if (!session) {
		const lang = langOverride ?? "ru";
		return (
			<LangProvider lang={lang} setLang={setLangOverride}>
				<AuthPage onLang={setLangOverride} />
			</LangProvider>
		);
	}
	return <SignedIn key={userId} langOverride={langOverride} setLangOverride={setLangOverride} />;
}

export default function App() {
	return (
		<BrowserRouter>
			<Root />
			<Toaster position="top-center" />
		</BrowserRouter>
	);
}

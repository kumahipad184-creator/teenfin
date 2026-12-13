import { useEffect, useState } from "react";
import { AuthClient, type Session } from "@supabase/auth-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const authConfigured = Boolean(url && anonKey);

// Only the auth part of Supabase is needed in the browser (keeps the site light).
const baseUrl = url ?? "https://example.supabase.co";
const key = anonKey ?? "missing-key";
const auth = new AuthClient({
	url: `${baseUrl}/auth/v1`,
	headers: { apikey: key, Authorization: `Bearer ${key}` },
	// Same storage key supabase-js used, so people stay signed in.
	storageKey: `sb-${new URL(baseUrl).hostname.split(".")[0]}-auth-token`,
	persistSession: true,
	autoRefreshToken: true,
	detectSessionInUrl: true,
	flowType: "implicit",
});

export const supabase = { auth };

let current: Session | null = null;

/** The access token for API calls, refreshed by supabase-js when it expires. */
export async function accessToken(): Promise<string | null> {
	const { data } = await supabase.auth.getSession();
	current = data.session;
	return data.session?.access_token ?? null;
}

/** The current session: undefined while loading, null when signed out. */
export function useSession(): Session | null | undefined {
	const [session, setSession] = useState<Session | null | undefined>(undefined);
	useEffect(() => {
		let live = true;
		supabase.auth.getSession().then(({ data }) => {
			if (live) {
				current = data.session;
				setSession(data.session);
			}
		});
		const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
			current = s;
			setSession(s);
		});
		return () => {
			live = false;
			sub.subscription.unsubscribe();
		};
	}, []);
	return session;
}

export function currentUser() {
	return current?.user ?? null;
}

export async function signOut() {
	await supabase.auth.signOut();
	window.location.assign("/");
}

// Every request to our own API carries the signed-in user's token.
const nativeFetch = window.fetch.bind(window);
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
	const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
	const sameOriginApi = href.startsWith("/app-api") || href.startsWith(`${window.location.origin}/app-api`);
	if (!sameOriginApi) return nativeFetch(input, init);
	const token = await accessToken();
	const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
	if (token) headers.set("Authorization", `Bearer ${token}`);
	return nativeFetch(input, { ...init, headers });
};

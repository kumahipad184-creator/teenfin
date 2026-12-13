// Who is calling? The browser sends the Supabase access token in the
// Authorization header; we ask Supabase who it belongs to.

export interface AppUser {
	id: string;
	email: string;
	name?: string;
}

const SUPABASE_URL = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;

// Small in-memory cache so one page load (several API calls) checks the token once.
const cache = new Map<string, { user: AppUser; until: number }>();
const TTL_MS = 60_000;

export async function getUser(c: any): Promise<AppUser | null> {
	// Local testing only: never set DEV_USER_ID on the real site.
	if (process.env.DEV_USER_ID && !process.env.VERCEL) {
		return { id: process.env.DEV_USER_ID, email: process.env.DEV_USER_EMAIL ?? "dev@example.com" };
	}

	const header: string | undefined = c.req.header("authorization");
	if (!header || !header.startsWith("Bearer ")) return null;
	const token = header.slice(7).trim();
	if (!token || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;

	const hit = cache.get(token);
	if (hit && hit.until > Date.now()) return hit.user;

	try {
		const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
			headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
		});
		if (!r.ok) return null;
		const u = await r.json();
		if (!u?.id) return null;
		const meta = u.user_metadata ?? {};
		const user: AppUser = { id: String(u.id), email: u.email ?? "", name: meta.full_name ?? meta.name ?? undefined };
		cache.set(token, { user, until: Date.now() + TTL_MS });
		if (cache.size > 500) {
			const now = Date.now();
			for (const [k, v] of cache) if (v.until < now) cache.delete(k);
		}
		return user;
	} catch {
		return null;
	}
}

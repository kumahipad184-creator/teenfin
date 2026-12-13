import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) console.warn("DATABASE_URL is not set");

// One shared connection pool per server instance.
// prepare: false — required by Supabase's connection pooler (port 6543).
export const sql = postgres(url ?? "postgres://localhost/teenfin", {
	prepare: false,
	max: Number(process.env.DB_POOL_MAX ?? 5),
	idle_timeout: 20,
	connect_timeout: 10,
	types: {
		// Return NUMERIC as a JS number and DATE as a plain "YYYY-MM-DD" string,
		// the same way the original Glide app did.
		numeric: { to: 1700, from: [1700], serialize: (x: unknown) => String(x), parse: (x: string) => Number(x) },
		date: { to: 1082, from: [1082], serialize: (x: unknown) => String(x), parse: (x: string) => x },
	},
});

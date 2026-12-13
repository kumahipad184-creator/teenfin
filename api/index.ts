// Vercel serverless function. vercel.json sends every /app-api/* request here
// as /api?path=<rest>; we turn it back into /app-api/<rest> for the Hono app.
import app from "../server/app.js";

async function handler(request: Request): Promise<Response> {
	const url = new URL(request.url);
	if (!url.pathname.startsWith("/app-api")) {
		const rest = url.searchParams.get("path") ?? "";
		url.searchParams.delete("path");
		url.pathname = "/app-api/" + decodeURIComponent(rest).replace(/^\/+/, "");
	}
	return app.fetch(new Request(url.toString(), request));
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;

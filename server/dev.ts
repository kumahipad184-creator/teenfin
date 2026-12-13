// Local API server for development: `npm run dev` starts this on :8787
// and Vite proxies /app-api to it.
import { serve } from "@hono/node-server";
import app from "./app.js";

const port = Number(process.env.API_PORT ?? 8787);
serve({ fetch: app.fetch, port });
console.log(`TeenFin API on http://localhost:${port}`);

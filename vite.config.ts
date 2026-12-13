import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: { "@glide/cn": fileURLToPath(new URL("./src/lib/cn.ts", import.meta.url)) },
	},
	server: {
		proxy: { "/app-api": "http://localhost:8787" },
	},
});

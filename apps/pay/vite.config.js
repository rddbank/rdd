import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The TonConnect manifest must declare the same origin that serves the
// page — wallets refuse a manifest whose `url` points elsewhere. The
// static file in public/ carries the production domain; in dev we answer
// the request ourselves so localhost works too.
function tonConnectManifestDev() {
	return {
		name: "tonconnect-manifest-dev",
		configureServer(server) {
			server.middlewares.use("/tonconnect-manifest.json", (req, res) => {
				const origin = `${req.headers["x-forwarded-proto"] ?? "http"}://${req.headers.host}`;
				res.setHeader("content-type", "application/json");
				res.end(
					JSON.stringify({
						url: origin,
						name: "Red Diamond",
						iconUrl: `${origin}/pay/red-diamond-logo.svg`,
					}),
				);
			});
		},
	};
}

export default defineConfig({
	// The app is served under /pay by Caddy in production.
	base: "/pay/",
	resolve: {
		// The vendored wave package may bring its own React through a file:
		// dependency; always use the app's single copy.
		dedupe: ["react", "react-dom"],
	},
	plugins: [react(), tailwindcss(), tonConnectManifestDev()],
	build: {
		rollupOptions: {
			input: {
				index: fileURLToPath(new URL("./index.html", import.meta.url)),
				pending: fileURLToPath(new URL("./pending.html", import.meta.url)),
				success: fileURLToPath(new URL("./success.html", import.meta.url)),
				expired: fileURLToPath(new URL("./expired.html", import.meta.url)),
				failed: fileURLToPath(new URL("./failed.html", import.meta.url)),
			},
			output: {
				manualChunks(id) {
					if (
						id.includes("node_modules/react") ||
						id.includes("node_modules/scheduler")
					)
						return "vendor-react";
					return undefined;
				},
			},
		},
	},
});

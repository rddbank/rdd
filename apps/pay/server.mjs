import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./dist", import.meta.url));
const port = Number(process.env.PORT ?? 3000);

const MIME = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".txt": "text/plain; charset=utf-8",
	".map": "application/json",
};

// The TonConnect manifest must declare the origin that serves the page;
// generate it per request so any domain works.
function tonConnectManifest(req, res) {
	const proto = req.headers["x-forwarded-proto"] ?? "http";
	const origin = `${proto}://${req.headers.host}`;
	res.setHeader("content-type", "application/json");
	res.end(
		JSON.stringify({
			url: origin,
			name: "Red Diamond",
			iconUrl: `${origin}/pay/red-diamond-logo.svg`,
		}),
	);
}

const SECURITY_HEADERS = {
	"x-content-type-options": "nosniff",
	"referrer-policy": "strict-origin-when-cross-origin",
	"permissions-policy": "camera=(), microphone=(), geolocation=()",
	"content-security-policy":
		"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https: wss:; worker-src 'self' blob:; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org",
};

const server = createServer(async (req, res) => {
	const url = new URL(req.url ?? "/", "http://localhost");
	let path = decodeURIComponent(url.pathname);

	if (path === "/tonconnect-manifest.json" || path === "/pay/tonconnect-manifest.json") {
		for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
			res.setHeader(key, value);
		}
		return tonConnectManifest(req, res);
	}

	// Caddy forwards /pay/* unchanged; the build uses base /pay/.
	if (path === "/pay" || path === "/pay/") path = "/index.html";
	else if (path.startsWith("/pay/")) path = path.slice(4) || "/index.html";
	if (path === "/") path = "/index.html";

	const rootWithSep = root.endsWith(sep) ? root : root + sep;
	const file = normalize(join(root, path));
	if (!file.startsWith(rootWithSep)) {
		res.writeHead(403).end();
		return;
	}

	try {
		const info = await stat(file);
		if (!info.isFile()) throw new Error("not a file");
		res.writeHead(200, {
			...SECURITY_HEADERS,
			"content-type": MIME[extname(file)] ?? "application/octet-stream",
			"cache-control": file.includes(`${join("assets")}`)
				? "public, max-age=31536000, immutable"
				: "no-cache",
		});
		createReadStream(file).pipe(res);
	} catch {
		res.writeHead(404, { "content-type": "text/plain" }).end("not found");
	}
});

server.listen(port, "0.0.0.0", () => {
	console.log(`pay listening on :${port}`);
});

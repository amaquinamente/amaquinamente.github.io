import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { SITE_CONFIG } from "../../src/data/hub_data.js";

const MIME_TYPES = {
	".css": "text/css; charset=utf-8",
	".html": "text/html; charset=utf-8",
	".js": "application/javascript; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".png": "image/png",
	".svg": "image/svg+xml",
	".webmanifest": "application/manifest+json; charset=utf-8",
};

const COMPETITOR_DENYLIST = [
	"ME-QR",
	"QR Code Generator",
	"QR TIGER",
	"remove.bg",
	"Photoroom",
	"GoFullPage",
	"FireShot",
	"Adobe",
	"ZebraDesigner",
];

export const SIBLING_TOOLS = [
	{
		slug: "qr-estatico-permanente",
		linkId: "#open-tool-1-link",
		heading: "QR_TOOL",
		withWorker: false,
	},
	{
		slug: "corretor-planilha-excel",
		linkId: "#open-tool-2-link",
		heading: "EXCEL_TOOL",
		withWorker: true,
	},
];

export function findChromiumExecutable() {
	if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
		return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
	}
	const cacheDir = path.join(os.homedir(), ".cache", "ms-playwright");
	if (!fs.existsSync(cacheDir)) return undefined;
	const candidates = fs
		.readdirSync(cacheDir)
		.filter((entry) => entry.startsWith("chromium-"))
		.sort()
		.reverse();
	for (const dir of candidates) {
		const exe = path.join(cacheDir, dir, "chrome-linux64", "chrome");
		if (fs.existsSync(exe)) return exe;
	}
	return undefined;
}

function collectFiles(dir, current = dir) {
	const out = [];
	for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
		const full = path.join(current, entry.name);
		if (entry.isDirectory()) out.push(...collectFiles(dir, full));
		else out.push(full);
	}
	return out;
}

function buildAllowedUrls() {
	const allowed = new Set([
		"https://www.w3.org/2000/svg",
		"http://www.w3.org/2000/svg",
	]);
	for (const value of Object.values(SITE_CONFIG.externalUrls)) {
		if (typeof value === "string" && /^https?:\/\//.test(value)) {
			allowed.add(value);
		}
	}
	return allowed;
}

export function auditDistHygiene(distDir) {
	assert.ok(fs.existsSync(distDir), "dist/ directory missing");
	const indexHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
	assert.match(indexHtml, /http-equiv="Content-Security-Policy"/);
	assert.ok(!indexHtml.includes("'unsafe-inline'"));
	assert.match(indexHtml, /<link rel="icon"/);
	assert.match(indexHtml, /<link rel="manifest"/);
	assert.ok(!indexHtml.includes("data-anchoring-mode"));

	const swText = fs.readFileSync(path.join(distDir, "sw.js"), "utf8");
	assert.match(swText, /CACHE_PREFIX = "amm-hub-"/);
	assert.match(swText, /isHubScopedNavigation/);
	assert.match(swText, /getPrecachePathnames/);

	const allowedUrls = buildAllowedUrls();
	const urlPattern = /https?:\/\/[^\s"'`<>)]+/g;
	const bannedCopy = [
		"Nota do protótipo",
		"rota vinculada na publicação",
		"rota conectada na implantação",
		"No ambiente oficial publicado",
		"calibrado para notebooks comuns de escritório sem travar",
	];

	for (const file of collectFiles(distDir)) {
		const ext = path.extname(file);
		if (![".html", ".js", ".css", ".webmanifest", ".svg"].includes(ext))
			continue;
		const text = fs.readFileSync(file, "utf8");
		const rel = path.relative(distDir, file);
		assert.ok(!/\/home\//.test(text), `dist/${rel} leaks /home/ path`);
		assert.ok(!/\$HOME\b/.test(text), `dist/${rel} leaks $HOME`);
		assert.ok(!/GPL\s*-\s*3\.0/i.test(text), `dist/${rel} leaks GPL-3.0`);
		assert.ok(!text.includes("amaquinamente/hub-solucoes-abertas"));
		assert.ok(!/\bzebra\b/i.test(text), `dist/${rel} leaks trademark zebra`);
		for (const phrase of bannedCopy) {
			assert.ok(!text.includes(phrase), `dist/${rel} leaks copy: ${phrase}`);
		}
		for (const rawUrl of text.match(urlPattern) || []) {
			const cleaned = rawUrl.replace(/[.,;:]+$/, "");
			assert.ok(
				allowedUrls.has(cleaned),
				`dist/${rel} contains unapproved URL: ${cleaned}`,
			);
		}
		for (const brand of COMPETITOR_DENYLIST) {
			assert.ok(!text.toLowerCase().includes(brand.toLowerCase()), brand);
		}
		if (ext === ".html") {
			assert.ok(!/\bstyle="/.test(text));
			assert.ok(!/\bon[a-z]+="/i.test(text));
		}
		if (ext === ".js") assert.ok(!/\binnerHTML\b/.test(text));
	}
}

function maybeServeSibling(pathname, res, siblingHits) {
	for (const tool of SIBLING_TOOLS) {
		const base = new RegExp(`^(\\/a-maquina-mente-hub)?\\/${tool.slug}\\/`);
		const root = new RegExp(`^(\\/a-maquina-mente-hub)?\\/${tool.slug}\\/?$`);
		if (root.test(pathname)) {
			const workerScript = tool.withWorker
				? "const w = new Worker('./assets/sibling-worker.js', { type: 'module' }); w.onmessage = () => { window.__siblingWorkerLoaded = true; };"
				: "";
			res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
			res.end(
				`<!DOCTYPE html><html lang='pt-BR'><head><link rel='icon' href='data:,'><link rel='stylesheet' href='./assets/sibling.css'></head><body><h1>${tool.heading}</h1><script src='./assets/sibling.js'></script><script type='module'>${workerScript}</script></body></html>`,
			);
			return true;
		}
		if (!base.test(pathname)) continue;
		const hit = siblingHits[tool.slug];
		if (pathname.endsWith("/assets/sibling.js")) {
			hit.js += 1;
			res.writeHead(200, {
				"Content-Type": "application/javascript; charset=utf-8",
				"Cache-Control": "no-store",
			});
			res.end("window.__siblingJsLoaded = true;\n");
			return true;
		}
		if (pathname.endsWith("/assets/sibling.css")) {
			hit.css += 1;
			res.writeHead(200, {
				"Content-Type": "text/css; charset=utf-8",
				"Cache-Control": "no-store",
			});
			res.end("body { color: rgb(17, 94, 54); }\n");
			return true;
		}
		if (tool.withWorker && pathname.endsWith("/assets/sibling-worker.js")) {
			hit.worker += 1;
			res.writeHead(200, {
				"Content-Type": "application/javascript; charset=utf-8",
				"Cache-Control": "no-store",
			});
			res.end("postMessage('ok');\n");
			return true;
		}
	}
	return false;
}

export function startStaticServer(distDir, protoPath) {
	const siblingHits = Object.fromEntries(
		SIBLING_TOOLS.map((t) => [t.slug, { js: 0, css: 0, worker: 0 }]),
	);
	const server = http.createServer((req, res) => {
		const pathname = decodeURIComponent(
			new URL(req.url || "/", "http://127.0.0.1").pathname,
		);
		if (pathname === "/__proto__" || pathname === "/__proto__/") {
			res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
			res.end(fs.readFileSync(protoPath));
			return;
		}
		if (maybeServeSibling(pathname, res, siblingHits)) return;
		if (pathname === "/a-maquina-mente-hub") {
			res.writeHead(301, { Location: "/a-maquina-mente-hub/" });
			res.end();
			return;
		}
		let relPath = pathname.startsWith("/a-maquina-mente-hub/")
			? pathname.slice("/a-maquina-mente-hub".length)
			: pathname;
		if (relPath === "/") relPath = "/index.html";
		const resolved = path.normalize(path.join(distDir, relPath));
		if (
			!resolved.startsWith(distDir) ||
			!fs.existsSync(resolved) ||
			fs.statSync(resolved).isDirectory()
		) {
			res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
			res.end("Not found");
			return;
		}
		res.writeHead(200, {
			"Content-Type":
				MIME_TYPES[path.extname(resolved)] || "application/octet-stream",
			"Cache-Control": "no-store",
		});
		fs.createReadStream(resolved).pipe(res);
	});
	return new Promise((resolve) => {
		server.listen(0, "127.0.0.1", () => {
			resolve({
				server,
				origin: `http://127.0.0.1:${server.address().port}`,
				siblingHits,
			});
		});
	});
}

export function attachStrictMonitors(page, allowedOrigin) {
	const errors = [];
	const externalRequests = [];
	const cspViolations = [];
	page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
	page.on("console", (msg) => {
		if (msg.type() !== "error") return;
		const text = msg.text();
		if (/Content Security Policy/i.test(text)) cspViolations.push(text);
		errors.push(`console.error: ${text}`);
	});
	page.on("response", (res) => {
		if (res.status() >= 400) errors.push(`http ${res.status()}: ${res.url()}`);
	});
	page.on("request", (req) => {
		const u = req.url();
		if (u.startsWith("data:") || u.startsWith("blob:")) return;
		if (!u.startsWith(allowedOrigin)) externalRequests.push(u);
	});
	return { errors, externalRequests, cspViolations };
}

export async function computeImageDiffPercent(page, bufA, bufB) {
	return page.evaluate(
		async ({ a, b }) => {
			const load = (b64) =>
				new Promise((resolve, reject) => {
					const img = new Image();
					img.onload = () => resolve(img);
					img.onerror = reject;
					img.src = `data:image/png;base64,${b64}`;
				});
			const [imgA, imgB] = await Promise.all([load(a), load(b)]);
			if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
				return {
					sizeMismatch: true,
					aSize: [imgA.width, imgA.height],
					bSize: [imgB.width, imgB.height],
					diffPct: 100,
				};
			}
			const draw = (img) => {
				const c = document.createElement("canvas");
				c.width = img.width;
				c.height = img.height;
				const ctx = c.getContext("2d");
				ctx.drawImage(img, 0, 0);
				return ctx.getImageData(0, 0, img.width, img.height).data;
			};
			const dataA = draw(imgA);
			const dataB = draw(imgB);
			let diffPixels = 0;
			for (let i = 0; i < dataA.length; i += 4) {
				if (
					Math.abs(dataA[i] - dataB[i]) > 2 ||
					Math.abs(dataA[i + 1] - dataB[i + 1]) > 2 ||
					Math.abs(dataA[i + 2] - dataB[i + 2]) > 2 ||
					Math.abs(dataA[i + 3] - dataB[i + 3]) > 2
				)
					diffPixels += 1;
			}
			const totalPixels = imgA.width * imgA.height;
			return {
				sizeMismatch: false,
				aSize: [imgA.width, imgA.height],
				bSize: [imgB.width, imgB.height],
				diffPixels,
				totalPixels,
				diffPct: (diffPixels / totalPixels) * 100,
			};
		},
		{ a: bufA.toString("base64"), b: bufB.toString("base64") },
	);
}

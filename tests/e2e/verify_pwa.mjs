import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { SITE_CONFIG } from "../../src/data/hub_data.js";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const DIST_DIR = path.join(REPO_ROOT, "dist");
const PROTO_PATH = path.join(
	REPO_ROOT,
	"docs/design_references/a_maquina_mente_hub_1_1.html",
);
const EXPECTED_PROTO_SHA256 =
	"c64465f8954d675cd0dbc47993219ef0c67fe609e0a42201f71a03e062b10acd";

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

function findChromiumExecutable() {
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

function auditDistHygiene() {
	assert.ok(fs.existsSync(DIST_DIR), "dist/ directory missing");
	const indexHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");
	assert.match(indexHtml, /http-equiv="Content-Security-Policy"/);
	assert.ok(!indexHtml.includes("'unsafe-inline'"));
	assert.match(indexHtml, /<link rel="icon"/);
	assert.match(indexHtml, /<link rel="manifest"/);
	assert.ok(!indexHtml.includes("data-anchoring-mode"));

	const swText = fs.readFileSync(path.join(DIST_DIR, "sw.js"), "utf8");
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

	for (const file of collectFiles(DIST_DIR)) {
		const ext = path.extname(file);
		if (![".html", ".js", ".css", ".webmanifest", ".svg"].includes(ext))
			continue;
		const text = fs.readFileSync(file, "utf8");
		const rel = path.relative(DIST_DIR, file);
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

function startStaticServer() {
	const siblingHits = { js: 0, css: 0 };
	const server = http.createServer((req, res) => {
		const pathname = decodeURIComponent(
			new URL(req.url || "/", "http://127.0.0.1").pathname,
		);
		if (pathname === "/__proto__" || pathname === "/__proto__/") {
			res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
			res.end(fs.readFileSync(PROTO_PATH));
			return;
		}
		if (
			/^(\/a-maquina-mente-hub)?\/qr-estatico-permanente\/assets\/sibling\.js$/.test(
				pathname,
			)
		) {
			siblingHits.js += 1;
			res.writeHead(200, {
				"Content-Type": "application/javascript; charset=utf-8",
				"Cache-Control": "no-store",
			});
			res.end("window.__siblingJsLoaded = true;\n");
			return;
		}
		if (
			/^(\/a-maquina-mente-hub)?\/qr-estatico-permanente\/assets\/sibling\.css$/.test(
				pathname,
			)
		) {
			siblingHits.css += 1;
			res.writeHead(200, {
				"Content-Type": "text/css; charset=utf-8",
				"Cache-Control": "no-store",
			});
			res.end("body { color: rgb(17, 94, 54); }\n");
			return;
		}
		if (
			/^(\/a-maquina-mente-hub)?\/qr-estatico-permanente\/?$/.test(pathname)
		) {
			res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
			res.end(
				"<!DOCTYPE html><html lang='pt-BR'><head><link rel='icon' href='data:,'><link rel='stylesheet' href='./assets/sibling.css'></head><body><h1>QR_TOOL</h1><script src='./assets/sibling.js'></script></body></html>",
			);
			return;
		}
		if (pathname === "/a-maquina-mente-hub") {
			res.writeHead(301, { Location: "/a-maquina-mente-hub/" });
			res.end();
			return;
		}
		let relPath = pathname.startsWith("/a-maquina-mente-hub/")
			? pathname.slice("/a-maquina-mente-hub".length)
			: pathname;
		if (relPath === "/") relPath = "/index.html";
		const resolved = path.normalize(path.join(DIST_DIR, relPath));
		if (
			!resolved.startsWith(DIST_DIR) ||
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

function attachStrictMonitors(page, allowedOrigin) {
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

async function assertCatalogAndRoadmap(page) {
	const dupIds = await page.evaluate(() => {
		const seen = new Map();
		for (const el of document.querySelectorAll("[id]")) {
			seen.set(el.id, (seen.get(el.id) || 0) + 1);
		}
		return Array.from(seen.entries()).filter(([, c]) => c > 1);
	});
	assert.deepEqual(dupIds, []);

	await page.click("#howto-toggle-btn");
	assert.equal(
		await page.getAttribute("#howto-toggle-btn", "aria-expanded"),
		"true",
	);
	await page.click("#howto-toggle-btn");
	assert.equal(
		await page.getAttribute("#howto-toggle-btn", "aria-expanded"),
		"false",
	);

	await page.fill(
		"#catalog-search-input",
		"<script>window.__xssSearch=1</script>",
	);
	assert.equal(await page.isVisible("#catalog-empty-state"), true);
	assert.equal(await page.evaluate(() => window.__xssSearch), undefined);
	await page.click("#catalog-reset-btn");

	await page.fill("#catalog-search-input", "orcamento");
	assert.equal(
		await page.locator("#catalog-upcoming-grid .project-card").count(),
		1,
	);
	await page.click("#catalog-search-clear");

	await page.click('[data-catalog-status="upcoming"]');
	assert.equal(
		await page.locator("#catalog-upcoming-grid .project-card").count(),
		9,
	);
	await page.click('[data-catalog-status="available"]');
	assert.equal(await page.isHidden("#catalog-upcoming-matches"), true);
	await page.click('[data-catalog-status="all"]');

	await page.click('[data-wave-filter="launch"]');
	assert.equal(
		await page.locator("#roadmap-cards-grid .project-card").count(),
		3,
	);
	await page.click('[data-wave-filter="backlog"]');
	assert.equal(
		await page.locator("#roadmap-cards-grid .project-card").count(),
		6,
	);
	await page.click('[data-wave-filter="all"]');

	await page.click('[data-vote-project="2"]');
	assert.match(await page.textContent("#modal-route-display"), /#2/);
	assert.equal(await page.isHidden("#modal-action-link"), true);
	await page.keyboard.press("Escape");

	assert.equal(
		await page.getAttribute("#open-tool-1-link", "href"),
		"../qr-estatico-permanente/",
	);
	assert.equal(
		await page.getAttribute("#github-tool-1-link", "href"),
		"https://github.com/amaquinamente/qr-estatico-permanente",
	);
	assert.equal(
		await page.getAttribute("#github-tool-1-link", "target"),
		"_blank",
	);
	assert.equal(
		await page.getAttribute("#github-tool-1-link", "rel"),
		"noopener noreferrer",
	);

	await page.click('[data-route-modal="video-tool-1"]');
	assert.match(await page.textContent("#modal-description"), /em produção/);
	assert.equal(await page.isVisible("#modal-action-link"), true);
	assert.equal(
		await page.getAttribute("#modal-action-link", "href"),
		"https://www.youtube.com/@amaquinamente",
	);
	assert.equal(
		await page.getAttribute("#modal-action-link", "rel"),
		"noopener noreferrer",
	);
	await page.click("#modal-close-btn");

	await page.click('[data-route-modal="youtube-voting"]');
	assert.equal(
		await page.getAttribute("#modal-action-link", "href"),
		"https://www.youtube.com/@amaquinamente",
	);
	await page.click("#modal-close-btn");

	await page.click('[data-route-modal="telegram-community"]');
	assert.equal(
		await page.getAttribute("#modal-action-link", "href"),
		"https://t.me/amaquinamente",
	);
	await page.click("#modal-close-btn");
}

async function assertDiagnosticAndSupport(page) {
	await page.click('#diagnostic-form button[type="submit"]');
	assert.equal(await page.isVisible("#diag-bottleneck-err"), true);
	assert.equal(await page.isVisible("#diag-proof-err"), true);

	await page.fill(
		"#diag-bottleneck",
		'<img src=x onerror="window.__xssDiag=1">',
	);
	await page.fill("#diag-proof", "Arquivo gerado em menos de 1 min");
	await page.click('[data-diag-env="Windows"]');
	await page.click('#diagnostic-form button[type="submit"]');
	assert.match(await page.textContent("#diagnostic-output-pre"), /Windows/);
	assert.equal(await page.evaluate(() => window.__xssDiag), undefined);

	assert.equal(await page.textContent("#metric-avg"), "R$ 0,00");
	assert.equal(await page.textContent("#metric-max"), "R$ 0,00");
	assert.equal(await page.textContent("#metric-count"), "0");
	assert.equal(await page.isChecked("#optin-public-name"), false);
	assert.equal(await page.locator("[data-anchoring-mode]").count(), 0);

	await page.click("#send-telegram-diag-btn");
	await page.locator("#modal-action-link").waitFor({ state: "visible" });
	assert.equal(await page.isVisible("#modal-action-link"), true);
	assert.equal(
		await page.getAttribute("#modal-action-link", "href"),
		"https://t.me/amaquinamente",
	);
	assert.equal(
		await page.getAttribute("#modal-action-link", "rel"),
		"noopener noreferrer",
	);
	await page.click("#modal-close-btn");

	await page.click('[data-support-amount="custom"]');
	await page.fill("#custom-brl-input", "0,00");
	await page.click("#prepare-support-btn");
	assert.equal(await page.isVisible("#support-amount-err"), true);

	await page.fill("#custom-brl-input", "1.234");
	await page.click("#prepare-support-btn");
	const confirmText = await page.textContent("#support-confirmation-box");
	assert.match(confirmText, /R\$ 1234,00/);
	assert.match(confirmText, /Anônimo por padrão/);
	assert.ok(!confirmText.includes("Nota do protótipo"));
	assert.equal(
		await page.getAttribute("#livepix-support-link", "href"),
		"https://livepix.gg/amaquinamente",
	);
	assert.equal(
		await page.getAttribute("#livepix-support-link", "rel"),
		"noopener noreferrer",
	);

	await page.check("#optin-public-name");
	const xssSup = '<img src=x onerror="window.__xssSup=1">';
	await page.fill("#supporter-public-name", xssSup);
	await page.click("#prepare-support-btn");
	assert.equal(await page.evaluate(() => window.__xssSup), undefined);
	assert.ok(
		(await page.textContent("#supporter-credit-preview")).includes(xssSup),
	);

	await page.click('[data-theme-option="dark"]');
	await page.reload({ waitUntil: "networkidle" });
	assert.equal(await page.getAttribute("html", "data-theme"), "dark");
}

async function testFunctionalFlows(browser, origin) {
	const ctx = await browser.newContext({
		viewport: { width: 1280, height: 800 },
	});
	const page = await ctx.newPage();
	const mon = attachStrictMonitors(page, origin);
	await page.route("**/*", (route) => {
		const url = route.request().url();
		if (
			url.startsWith(origin) ||
			url.startsWith("data:") ||
			url.startsWith("blob:")
		) {
			return route.continue();
		}
		return route.abort();
	});
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });
	await assertCatalogAndRoadmap(page);
	await assertDiagnosticAndSupport(page);
	assert.deepEqual(mon.externalRequests, []);
	assert.deepEqual(mon.cspViolations, []);
	assert.deepEqual(mon.errors, []);
	await ctx.close();
}

async function testOfflineServiceWorker(browser, origin, siblingHits) {
	for (const mountPath of ["/", "/a-maquina-mente-hub/"]) {
		const ctx = await browser.newContext({
			viewport: { width: 1280, height: 800 },
		});
		const page = await ctx.newPage();
		const mon = attachStrictMonitors(page, origin);

		await page.goto(`${origin}${mountPath}`, { waitUntil: "networkidle" });
		await page.evaluate(async () => {
			const reg = await navigator.serviceWorker.ready;
			if (!reg.active) throw new Error("SW not active");
		});
		await page.reload({ waitUntil: "networkidle" });
		const info = await page.evaluate(async () => ({
			controller: navigator.serviceWorker.controller?.scriptURL || null,
			cacheNames: await caches.keys(),
		}));
		assert.ok(info.controller, `SW did not control ${mountPath}`);
		const hubCaches = info.cacheNames.filter((n) => n.startsWith("amm-hub-"));
		assert.ok(hubCaches.length >= 1);

		await ctx.setOffline(true);
		await page.reload({ waitUntil: "domcontentloaded" });
		assert.equal(await page.textContent(".brand-title"), "A Máquina Mente");
		await ctx.setOffline(false);

		const beforeJs = siblingHits.js;
		const beforeCss = siblingHits.css;
		await page.click("#open-tool-1-link");
		await page.waitForLoadState("networkidle");
		assert.equal(await page.textContent("h1"), "QR_TOOL");
		assert.equal(await page.evaluate(() => window.__siblingJsLoaded), true);
		assert.equal(siblingHits.js, beforeJs + 1);
		assert.equal(siblingHits.css, beforeCss + 1);

		await page.reload({ waitUntil: "networkidle" });
		assert.equal(siblingHits.js, beforeJs + 2);
		assert.equal(siblingHits.css, beforeCss + 2);

		const siblingCached = await page.evaluate(async () => {
			const hits = [];
			for (const name of await caches.keys()) {
				if (!name.startsWith("amm-hub-")) continue;
				const cache = await caches.open(name);
				for (const req of await cache.keys()) {
					if (req.url.includes("/qr-estatico-permanente/")) {
						hits.push({ name, url: req.url });
					}
				}
			}
			return hits;
		});
		assert.deepEqual(
			siblingCached,
			[],
			`Hub SW cached sibling entries at ${mountPath}`,
		);

		assert.deepEqual(mon.externalRequests, []);
		assert.deepEqual(mon.cspViolations, []);
		assert.deepEqual(mon.errors, []);
		await ctx.close();
	}
}

async function computeImageDiffPercent(page, bufA, bufB) {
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

async function testVisualParity(browser, origin) {
	const helperCtx = await browser.newContext({
		viewport: { width: 1280, height: 800 },
	});
	const helperPage = await helperCtx.newPage();
	const viewports = [
		{ width: 1280, height: 800, maxDiffPct: 0.05 },
		{ width: 768, height: 1024, maxDiffPct: 0.05 },
		{ width: 390, height: 844, maxDiffPct: null },
	];
	const report = [];
	for (const vp of viewports) {
		for (const theme of ["light", "dark"]) {
			const ctx = await browser.newContext({
				viewport: { width: vp.width, height: vp.height },
				colorScheme: theme,
				reducedMotion: "reduce",
			});
			const pApp = await ctx.newPage();
			const pProto = await ctx.newPage();
			for (const p of [pApp, pProto]) {
				await p.addInitScript(
					(t) => localStorage.setItem("amm_theme_pref", t),
					theme,
				);
			}
			await pApp.goto(`${origin}/`, { waitUntil: "networkidle" });
			await pProto.goto(`${origin}/__proto__/`, { waitUntil: "networkidle" });
			// Authorized visual exception: remove prototype review toggle strictly in memory
			// so full-page height matches without modifying the immutable prototype on disk.
			await pProto.evaluate(() => {
				document.querySelector(".anchoring-panel .segmented-bar")?.remove();
			});

			const overflow = await pApp.evaluate(() => ({
				scrollWidth: document.documentElement.scrollWidth,
				clientWidth: document.documentElement.clientWidth,
			}));
			assert.ok(overflow.scrollWidth <= overflow.clientWidth);

			if (vp.maxDiffPct !== null) {
				const [sA, sB] = await Promise.all([
					pApp.screenshot({
						fullPage: true,
						mask: [
							pApp.locator(".spec-route-chip"),
							pApp.locator('[aria-label^="Projeto #3"] .project-card-desc'),
						],
					}),
					pProto.screenshot({
						fullPage: true,
						mask: [
							pProto.locator(".spec-route-chip"),
							pProto.locator('[aria-label^="Projeto #3"] .project-card-desc'),
						],
					}),
				]);
				const diff = await computeImageDiffPercent(helperPage, sA, sB);
				assert.equal(diff.sizeMismatch, false);
				assert.ok(diff.diffPct <= vp.maxDiffPct);
				report.push({ viewport: `${vp.width}x${vp.height}`, theme, ...diff });
			} else {
				const tok = () => ({
					bodyBg: getComputedStyle(document.body).backgroundColor,
					h1Font: getComputedStyle(document.querySelector(".intro-headline"))
						.fontSize,
					brandTitle: document.querySelector(".brand-title").textContent,
				});
				assert.deepEqual(await pApp.evaluate(tok), await pProto.evaluate(tok));
				report.push({
					viewport: `${vp.width}x${vp.height}`,
					theme,
					overflowPx: 0,
					tokensMatch: true,
				});
			}
			await ctx.close();
		}
	}
	await helperCtx.close();
	return report;
}

async function run() {
	const protoSha = crypto
		.createHash("sha256")
		.update(fs.readFileSync(PROTO_PATH))
		.digest("hex");
	assert.equal(protoSha, EXPECTED_PROTO_SHA256);
	auditDistHygiene();

	const { server, origin, siblingHits } = await startStaticServer();
	const browser = await chromium.launch({
		headless: true,
		executablePath: findChromiumExecutable(),
	});
	try {
		await testFunctionalFlows(browser, origin);
		await testOfflineServiceWorker(browser, origin, siblingHits);
		const report = await testVisualParity(browser, origin);
		console.log("E2E_VERIFICATION_PASS", JSON.stringify(report));
	} finally {
		await browser.close();
		server.close();
	}
}

run().catch((err) => {
	console.error("E2E_VERIFICATION_FAIL:", err);
	process.exit(1);
});

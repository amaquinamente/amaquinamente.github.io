import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import {
	SIBLING_TOOLS,
	attachStrictMonitors,
	auditDistHygiene,
	computeImageDiffPercent,
	findChromiumExecutable,
	startStaticServer,
} from "./helpers.mjs";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const DIST_DIR = path.join(REPO_ROOT, "dist");
const PROTO_PATH = path.join(
	REPO_ROOT,
	"docs/design_references/a_maquina_mente_hub_1_1.html",
);
const EXPECTED_PROTO_SHA256 =
	"c64465f8954d675cd0dbc47993219ef0c67fe609e0a42201f71a03e062b10acd";

async function assertCatalogAndRoadmap(page) {
	const dupIds = await page.evaluate(() => {
		const seen = new Map();
		for (const el of document.querySelectorAll("[id]")) {
			seen.set(el.id, (seen.get(el.id) || 0) + 1);
		}
		return Array.from(seen.entries()).filter(([, c]) => c > 1);
	});
	assert.deepEqual(dupIds, []);

	for (const toggleId of ["#howto-toggle-btn", "#howto-toggle-btn-2"]) {
		await page.click(toggleId);
		assert.equal(await page.getAttribute(toggleId, "aria-expanded"), "true");
		await page.click(toggleId);
		assert.equal(await page.getAttribute(toggleId, "aria-expanded"), "false");
	}

	await page.fill(
		"#catalog-search-input",
		"<script>window.__xssSearch=1</script>",
	);
	assert.equal(await page.isVisible("#catalog-empty-state"), true);
	assert.equal(await page.evaluate(() => window.__xssSearch), undefined);
	await page.click("#catalog-reset-btn");

	await page.fill("#catalog-search-input", "qr");
	assert.equal(await page.isVisible("#featured-tool-card"), true);
	assert.equal(await page.isHidden("#featured-tool-card-2"), true);
	assert.equal(await page.isHidden("#catalog-upcoming-matches"), true);
	await page.click("#catalog-search-clear");

	await page.fill("#catalog-search-input", "excel");
	assert.equal(await page.isHidden("#featured-tool-card"), true);
	assert.equal(await page.isVisible("#featured-tool-card-2"), true);
	assert.equal(
		await page.locator("#catalog-upcoming-grid .project-card").count(),
		2,
	);
	await page.click("#catalog-search-clear");

	await page.fill("#catalog-search-input", "orcamento");
	assert.equal(await page.isHidden("#featured-tool-card"), true);
	assert.equal(await page.isHidden("#featured-tool-card-2"), true);
	assert.equal(
		await page.locator("#catalog-upcoming-grid .project-card").count(),
		1,
	);
	await page.click("#catalog-search-clear");

	await page.click('[data-catalog-status="upcoming"]');
	assert.equal(await page.isHidden("#featured-tool-card"), true);
	assert.equal(await page.isHidden("#featured-tool-card-2"), true);
	assert.equal(
		await page.locator("#catalog-upcoming-grid .project-card").count(),
		8,
	);
	await page.click('[data-catalog-status="available"]');
	assert.equal(await page.isVisible("#featured-tool-card"), true);
	assert.equal(await page.isVisible("#featured-tool-card-2"), true);
	assert.equal(await page.isHidden("#catalog-upcoming-matches"), true);
	await page.click('[data-catalog-status="all"]');

	assert.equal(
		await page.textContent("#roadmap-count-label"),
		"Exibindo 8 projetos mapeados (#3 a #10)",
	);
	await page.click('[data-wave-filter="launch"]');
	assert.equal(
		await page.locator("#roadmap-cards-grid .project-card").count(),
		2,
	);
	assert.equal(
		await page.textContent("#roadmap-count-label"),
		"Exibindo 2 projetos da Onda de Lançamento (#3 a #4)",
	);
	await page.click('[data-wave-filter="backlog"]');
	assert.equal(
		await page.locator("#roadmap-cards-grid .project-card").count(),
		6,
	);
	await page.click('[data-wave-filter="all"]');

	await page.click('[data-vote-project="3"]');
	assert.match(await page.textContent("#modal-route-display"), /#3/);
	assert.equal(await page.isHidden("#modal-action-link"), true);
	await page.keyboard.press("Escape");

	const toolLinks = [
		[
			"#open-tool-1-link",
			"../qr-estatico-permanente/",
			"#github-tool-1-link",
			"https://github.com/amaquinamente/qr-estatico-permanente",
			"video-tool-1",
		],
		[
			"#open-tool-2-link",
			"../corretor-planilha-excel/",
			"#github-tool-2-link",
			"https://github.com/amaquinamente/corretor-planilha-excel",
			"video-tool-2",
		],
	];
	for (const [openId, href, ghId, ghUrl, videoKey] of toolLinks) {
		assert.equal(await page.getAttribute(openId, "href"), href);
		assert.equal(await page.getAttribute(ghId, "href"), ghUrl);
		assert.equal(await page.getAttribute(ghId, "target"), "_blank");
		assert.equal(await page.getAttribute(ghId, "rel"), "noopener noreferrer");
		await page.click(`[data-route-modal="${videoKey}"]`);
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
	}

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

async function assertSiblingIsolation(page, origin, mountPath, siblingHits) {
	for (const tool of SIBLING_TOOLS) {
		await page.goto(`${origin}${mountPath}`, { waitUntil: "networkidle" });
		const preController = await page.evaluate(
			() => navigator.serviceWorker.controller?.scriptURL || null,
		);
		assert.ok(preController, `SW lost control before clicking ${tool.slug}`);
		const hit = siblingHits[tool.slug];
		const beforeJs = hit.js;
		const beforeCss = hit.css;
		const beforeWorker = hit.worker;
		await page.click(tool.linkId);
		await page.waitForLoadState("networkidle");
		assert.equal(await page.textContent("h1"), tool.heading);
		assert.equal(await page.evaluate(() => window.__siblingJsLoaded), true);
		assert.equal(hit.js, beforeJs + 1);
		assert.equal(hit.css, beforeCss + 1);
		if (tool.withWorker) {
			await page.waitForFunction(() => window.__siblingWorkerLoaded === true);
			assert.equal(hit.worker, beforeWorker + 1);
		}

		await page.reload({ waitUntil: "networkidle" });
		assert.equal(hit.js, beforeJs + 2);
		assert.equal(hit.css, beforeCss + 2);
		if (tool.withWorker) {
			await page.waitForFunction(() => window.__siblingWorkerLoaded === true);
			assert.equal(hit.worker, beforeWorker + 2);
		}

		const siblingCached = await page.evaluate(async (slug) => {
			const hits = [];
			for (const name of await caches.keys()) {
				if (!name.startsWith("amm-hub-")) continue;
				const cache = await caches.open(name);
				for (const req of await cache.keys()) {
					if (req.url.includes(`/${slug}/`)) {
						hits.push({ name, url: req.url });
					}
				}
			}
			return hits;
		}, tool.slug);
		assert.deepEqual(
			siblingCached,
			[],
			`Hub SW cached ${tool.slug} entries at ${mountPath}`,
		);
	}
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

		await assertSiblingIsolation(page, origin, mountPath, siblingHits);

		assert.deepEqual(mon.externalRequests, []);
		assert.deepEqual(mon.cspViolations, []);
		assert.deepEqual(mon.errors, []);
		await ctx.close();
	}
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
			// so unchanged section heights match without modifying the immutable prototype on disk.
			await pProto.evaluate(() => {
				document.querySelector(".anchoring-panel .segmented-bar")?.remove();
			});

			const overflow = await pApp.evaluate(() => ({
				scrollWidth: document.documentElement.scrollWidth,
				clientWidth: document.documentElement.clientWidth,
			}));
			assert.ok(overflow.scrollWidth <= overflow.clientWidth);

			const cardTokenDiff = await pApp.evaluate(() => {
				const read = (sel) => {
					const el = document.querySelector(sel);
					const cs = getComputedStyle(el);
					const title = getComputedStyle(el.querySelector(".featured-title"));
					const platen = getComputedStyle(el.querySelector(".featured-platen"));
					return {
						bg: cs.backgroundColor,
						borderRadius: cs.borderRadius,
						titleSize: title.fontSize,
						titleWeight: title.fontWeight,
						platenBg: platen.backgroundColor,
					};
				};
				return {
					c1: read("#featured-tool-card"),
					c2: read("#featured-tool-card-2"),
					gap:
						document
							.querySelector("#featured-tool-card-2")
							.getBoundingClientRect().top -
						document
							.querySelector("#featured-tool-card")
							.getBoundingClientRect().bottom,
				};
			});
			assert.deepEqual(cardTokenDiff.c2, cardTokenDiff.c1);
			assert.equal(Math.round(cardTokenDiff.gap), 18);

			if (vp.maxDiffPct !== null) {
				// Authorized visual exceptions: align the two changed blocks strictly in memory
				// after asserting live overflow, card-2 tokens, and gap so unchanged regions sit
				// at identical subpixel coordinates against the immutable 1-card prototype.
				await pApp.evaluate(() => {
					document.getElementById("featured-tool-card-2")?.remove();
					document.getElementById("roadmap-cards-grid")?.remove();
				});
				await pProto.evaluate(() => {
					document.getElementById("roadmap-cards-grid")?.remove();
				});
				const regions = [
					["header", []],
					[".hub-intro", []],
					["#featured-tool-card", [".spec-route-chip"]],
					[".boundary-callout", [".boundary-points strong"]],
					["#servicos-sob-medida", []],
					["#apoiar", []],
					["footer", []],
				];
				const sectionDiffs = [];
				for (const [sel, maskSels] of regions) {
					const [sA, sB] = await Promise.all([
						pApp.locator(sel).screenshot({
							mask: maskSels.map((m) => pApp.locator(m)),
						}),
						pProto.locator(sel).screenshot({
							mask: maskSels.map((m) => pProto.locator(m)),
						}),
					]);
					const diff = await computeImageDiffPercent(helperPage, sA, sB);
					assert.equal(diff.sizeMismatch, false, `${sel} size mismatch`);
					assert.ok(
						diff.diffPct <= vp.maxDiffPct,
						`${sel} diff ${diff.diffPct}`,
					);
					sectionDiffs.push({ sel, diffPct: diff.diffPct });
				}
				report.push({
					viewport: `${vp.width}x${vp.height}`,
					theme,
					card2TokensMatch: true,
					sectionDiffs,
				});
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
					card2TokensMatch: true,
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
	auditDistHygiene(DIST_DIR);

	const { server, origin, siblingHits } = await startStaticServer(
		DIST_DIR,
		PROTO_PATH,
	);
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

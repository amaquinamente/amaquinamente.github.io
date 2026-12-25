import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
	ANCHORING_METRICS,
	AVAILABLE_PROJECTS,
	ROADMAP_PROJECTS,
	ROUTE_CONFIGS,
	SITE_CONFIG,
} from "../../src/data/hub_data.js";
import {
	compileDiagnosticSummary,
	filterCatalog,
	filterRoadmap,
	formatBRL,
	isHubScopedNavigation,
	normalizeText,
	parseCustomBRL,
	resolveSiblingToolUrl,
	resolveSupportSummary,
} from "../../src/core/hub_logic.js";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const CLEAN_PROTO_PATH = path.join(
	REPO_ROOT,
	"docs/design_references/a_maquina_mente_hub_1_1.html",
);
const EXPECTED_CLEAN_BYTES = 125712;
const EXPECTED_CLEAN_SHA256 =
	"c64465f8954d675cd0dbc47993219ef0c67fe609e0a42201f71a03e062b10acd";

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

test("prototype design reference matches clean SHA-256 and terminates at </html>", () => {
	const bytes = fs.readFileSync(CLEAN_PROTO_PATH);
	assert.equal(bytes.length, EXPECTED_CLEAN_BYTES);
	const digest = crypto.createHash("sha256").update(bytes).digest("hex");
	assert.equal(digest, EXPECTED_CLEAN_SHA256);
	const text = bytes.toString("utf8");
	assert.ok(text.endsWith("</html>"));
	assert.ok(!text.includes("GPL - 3.0"));
});

test("package.json keeps zero runtime dependencies and auto-builds before tests", () => {
	const pkg = JSON.parse(
		fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"),
	);
	assert.deepEqual(pkg.dependencies, {});
	assert.equal(pkg.version, "0.0.1");
	assert.match(pkg.scripts.test, /npm run build/);
	assert.match(pkg.scripts.test, /test:unit/);
	assert.match(pkg.scripts.test, /test:e2e/);
});

test("source files avoid innerHTML sinks, inline styles, and unverified strings", () => {
	const filesToCheck = [
		"index.html",
		"public/theme-init.js",
		"src/main.js",
		"src/core/hub_logic.js",
		"src/data/hub_data.js",
		"src/ui/dom_utils.js",
		"src/ui/theme_and_nav.js",
		"src/ui/catalog_and_roadmap.js",
		"src/ui/diagnostic_form.js",
		"src/ui/support_module.js",
		"src/ui/route_modal.js",
	];
	for (const rel of filesToCheck) {
		const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
		assert.ok(!/\binnerHTML\b/.test(content), `${rel} contains innerHTML`);
		assert.ok(!/\bouterHTML\b/.test(content), `${rel} contains outerHTML`);
		assert.ok(
			!/\binsertAdjacentHTML\b/.test(content),
			`${rel} contains insertAdjacentHTML`,
		);
		assert.ok(
			!/\bdocument\.write\b/.test(content),
			`${rel} contains document.write`,
		);
		assert.ok(!/\beval\s*\(/.test(content), `${rel} contains eval(`);
		assert.ok(
			!/style="/.test(content),
			`${rel} contains inline style attribute`,
		);
		assert.ok(!/\.style\./.test(content), `${rel} contains .style. mutation`);
		assert.ok(
			!/GPL\s*-\s*3\.0/i.test(content),
			`${rel} contains stray GPL-3.0`,
		);
		assert.ok(
			!content.includes("amaquinamente/hub-solucoes-abertas"),
			`${rel} contains unregistered handle/repo string`,
		);
		assert.ok(
			!/\/home\//.test(content),
			`${rel} contains hardcoded /home/ path`,
		);
		for (const brand of COMPETITOR_DENYLIST) {
			assert.ok(
				!content.toLowerCase().includes(brand.toLowerCase()),
				`${rel} contains banned competitor name: ${brand}`,
			);
		}
	}
});

test("catalog and roadmap data preserve scope rules and honest defaults", () => {
	assert.deepEqual(
		AVAILABLE_PROJECTS.map((p) => p.id),
		[1, 2],
	);
	assert.equal(ROADMAP_PROJECTS.length, 8);
	assert.equal(
		ROADMAP_PROJECTS.find((p) => p.id === 2),
		undefined,
	);
	const projectTwo = AVAILABLE_PROJECTS.find((p) => p.id === 2);
	assert.ok(projectTwo);
	assert.ok(!/\bcsv\b/i.test(projectTwo.title));
	assert.ok(!/\bcsv\b/i.test(projectTwo.summary));

	assert.equal(ANCHORING_METRICS.initial.avg, 0);
	assert.equal(ANCHORING_METRICS.initial.max, 0);
	assert.equal(ANCHORING_METRICS.initial.count, 0);
	assert.equal("populated" in ANCHORING_METRICS, false);

	assert.equal(SITE_CONFIG.toolOneRelativePath, "../qr-estatico-permanente/");
	assert.equal(SITE_CONFIG.toolTwoRelativePath, "../corretor-planilha-excel/");
	assert.equal(
		SITE_CONFIG.externalUrls.toolOneLive,
		SITE_CONFIG.toolOneRelativePath,
	);
	assert.equal(
		SITE_CONFIG.externalUrls.toolTwoLive,
		SITE_CONFIG.toolTwoRelativePath,
	);
	assert.equal(
		SITE_CONFIG.externalUrls.toolTwoRepo,
		"https://github.com/amaquinamente/corretor-planilha-excel",
	);
	assert.equal(
		ROUTE_CONFIGS["open-tool-1"].routeText,
		"../qr-estatico-permanente/",
	);
	assert.equal(
		ROUTE_CONFIGS["github-tool-1"].routeText,
		"https://github.com/amaquinamente/qr-estatico-permanente",
	);
	assert.equal(
		ROUTE_CONFIGS["video-tool-2"].actionUrl,
		"https://www.youtube.com/@amaquinamente",
	);
	assert.match(ROUTE_CONFIGS["youtube-voting"].description, /#3 a #10/);
	assert.match(ROUTE_CONFIGS["youtube-voting"].routeText, /#3/);
	assert.equal(
		SITE_CONFIG.externalUrls.youtubeChannel,
		"https://www.youtube.com/@amaquinamente",
	);
	assert.equal(
		SITE_CONFIG.externalUrls.telegramCommunity,
		"https://t.me/amaquinamente",
	);
	assert.equal(
		SITE_CONFIG.externalUrls.voluntarySupport,
		"https://livepix.gg/amaquinamente",
	);
	assert.equal(SITE_CONFIG.externalUrls.toolOneVideo, null);
	assert.equal(SITE_CONFIG.externalUrls.toolTwoVideo, null);
});

test("normalizeText and filterCatalog handle accent-insensitive search and status tabs", () => {
	assert.equal(normalizeText("Orçamento"), "orcamento");

	const defaultRes = filterCatalog(
		"",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(
		defaultRes.matchingAvailable.map((p) => p.id),
		[1, 2],
	);
	assert.equal(defaultRes.showUpcomingInCatalog, false);
	assert.equal(defaultRes.totalMatches, 10);

	const qrRes = filterCatalog(
		"qr",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(
		qrRes.matchingAvailable.map((p) => p.id),
		[1],
	);
	assert.deepEqual(qrRes.matchingUpcoming, []);

	const excelRes = filterCatalog(
		"excel",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(
		excelRes.matchingAvailable.map((p) => p.id),
		[2],
	);
	assert.deepEqual(
		excelRes.matchingUpcoming.map((p) => p.id),
		[9, 10],
	);

	const planilhaRes = filterCatalog(
		"planilha",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(
		planilhaRes.matchingAvailable.map((p) => p.id),
		[2],
	);
	assert.deepEqual(
		planilhaRes.matchingUpcoming.map((p) => p.id),
		[4, 10],
	);

	const cnpjRes = filterCatalog(
		"cnpj",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(
		cnpjRes.matchingAvailable.map((p) => p.id),
		[2],
	);
	assert.deepEqual(
		cnpjRes.matchingUpcoming.map((p) => p.id),
		[6],
	);

	const nfeRes = filterCatalog(
		"nfe",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(
		nfeRes.matchingAvailable.map((p) => p.id),
		[2],
	);
	assert.deepEqual(
		nfeRes.matchingUpcoming.map((p) => p.id),
		[4],
	);

	const searchRes = filterCatalog(
		"orcamento",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(searchRes.matchingAvailable, []);
	assert.equal(searchRes.showUpcomingInCatalog, true);
	assert.deepEqual(
		searchRes.matchingUpcoming.map((p) => p.id),
		[6],
	);

	const upcomingRes = filterCatalog(
		"",
		"upcoming",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.deepEqual(upcomingRes.matchingAvailable, []);
	assert.equal(upcomingRes.showUpcomingInCatalog, true);
	assert.equal(upcomingRes.matchingUpcoming.length, 8);

	const emptyRes = filterCatalog(
		"inexistente999",
		"all",
		AVAILABLE_PROJECTS,
		ROADMAP_PROJECTS,
	);
	assert.equal(emptyRes.totalMatches, 0);
});

test("filterRoadmap partitions launch wave and backlog accurately with dynamic labels", () => {
	const all = filterRoadmap("all", ROADMAP_PROJECTS);
	assert.equal(all.filtered.length, 8);
	assert.equal(all.countLabel, "Exibindo 8 projetos mapeados (#3 a #10)");

	const launch = filterRoadmap("launch", ROADMAP_PROJECTS);
	assert.deepEqual(
		launch.filtered.map((p) => p.id),
		[3, 4],
	);
	assert.equal(
		launch.countLabel,
		"Exibindo 2 projetos da Onda de Lançamento (#3 a #4)",
	);

	const backlog = filterRoadmap("backlog", ROADMAP_PROJECTS);
	assert.deepEqual(
		backlog.filtered.map((p) => p.id),
		[5, 6, 7, 8, 9, 10],
	);
	assert.equal(
		backlog.countLabel,
		"Exibindo 6 projetos do Backlog Inicial (#5 a #10)",
	);
});

test("compileDiagnosticSummary validates required fields and formats output", () => {
	const empty = compileDiagnosticSummary({ bottleneck: "   ", proof: "" });
	assert.equal(empty.valid, false);
	assert.deepEqual(empty.errors, { bottleneck: true, proof: true });

	const ok = compileDiagnosticSummary({
		bottleneck: "Consolidar 120 PDFs por semana",
		environment: "Windows",
		impact: "",
		proof: "Gerar planilha final sem divergencia",
		contactName: "",
		contactHours: "",
	});
	assert.equal(ok.valid, true);
	assert.match(ok.text, /Consolidar 120 PDFs por semana/);
	assert.match(ok.text, /Windows/);
	assert.match(ok.text, /Não informado/);
	assert.match(ok.text, /Gerar planilha final sem divergencia/);
});

test("BRL formatting and parsing cover valid pt-BR inputs and reject invalid values", () => {
	assert.equal(formatBRL(0), "R$ 0,00");
	assert.equal(formatBRL(45), "R$ 45,00");
	assert.equal(formatBRL(1234.5), "R$ 1234,50");

	assert.equal(parseCustomBRL("20"), 20);
	assert.equal(parseCustomBRL("35,00"), 35);
	assert.equal(parseCustomBRL("35.00"), 35);
	assert.equal(parseCustomBRL("35,5"), 35.5);
	assert.equal(parseCustomBRL("1.000"), 1000);
	assert.equal(parseCustomBRL("1.234"), 1234);
	assert.equal(parseCustomBRL("1.234,56"), 1234.56);
	assert.equal(parseCustomBRL("1 000,00"), 1000);
	assert.equal(parseCustomBRL("1.234.567,89"), 1234567.89);
	assert.equal(parseCustomBRL("0"), 0);
	assert.equal(parseCustomBRL("0,00"), 0);

	for (const bad of [
		"",
		"abc",
		"-10",
		"1e5",
		",50",
		"50,",
		"100,123",
		"12.345.67",
	]) {
		assert.ok(
			Number.isNaN(parseCustomBRL(bad)),
			`expected NaN for ${JSON.stringify(bad)}`,
		);
	}
});

test("resolveSupportSummary enforces positive BRL and anonymous-by-default privacy", () => {
	assert.equal(
		resolveSupportSummary({
			selectedOption: "custom",
			customRaw: "0,00",
			optedIn: false,
			displayName: "",
		}).valid,
		false,
	);

	const anon = resolveSupportSummary({
		selectedOption: "50",
		customRaw: "",
		optedIn: false,
		displayName: "Nome Ignorado",
	});
	assert.equal(anon.valid, true);
	assert.equal(anon.formattedAmount, "R$ 50,00");
	assert.match(anon.recognitionSummary, /Anônimo por padrão/);

	const optInNoName = resolveSupportSummary({
		selectedOption: "custom",
		customRaw: "1.234",
		optedIn: true,
		displayName: "   ",
	});
	assert.equal(optInNoName.valid, true);
	assert.equal(optInNoName.formattedAmount, "R$ 1234,00");
	assert.match(optInNoName.recognitionSummary, /sem nome preenchido/);

	const optInNamed = resolveSupportSummary({
		selectedOption: "100",
		customRaw: "",
		optedIn: true,
		displayName: "Fernanda Lima",
	});
	assert.equal(optInNamed.valid, true);
	assert.match(optInNamed.recognitionSummary, /"Fernanda Lima"/);
});

test("subpath sibling tool URL resolution and SW scope guard avoid hijacking", () => {
	for (const rel of [
		"../qr-estatico-permanente/",
		"../corretor-planilha-excel/",
	]) {
		const slug = rel.slice(3);
		assert.equal(
			resolveSiblingToolUrl("https://example.com/", rel),
			`https://example.com/${slug}`,
		);
		assert.equal(
			resolveSiblingToolUrl("https://example.com/a-maquina-mente-hub/", rel),
			`https://example.com/${slug}`,
		);
		assert.equal(
			isHubScopedNavigation(
				`https://example.com/${slug}`,
				"https://example.com/",
			),
			false,
		);
		assert.equal(
			isHubScopedNavigation(
				`https://example.com/a-maquina-mente-hub/${slug}`,
				"https://example.com/a-maquina-mente-hub/",
			),
			false,
		);
	}

	assert.equal(
		isHubScopedNavigation("https://example.com/", "https://example.com/"),
		true,
	);
	assert.equal(
		isHubScopedNavigation(
			"https://example.com/index.html",
			"https://example.com/",
		),
		true,
	);
	assert.equal(
		isHubScopedNavigation(
			"https://example.com/a-maquina-mente-hub/",
			"https://example.com/a-maquina-mente-hub/",
		),
		true,
	);
	assert.equal(
		isHubScopedNavigation(
			"https://example.com/a-maquina-mente-hub",
			"https://example.com/a-maquina-mente-hub/",
		),
		true,
	);
});

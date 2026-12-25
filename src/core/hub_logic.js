/**
 * Pure deterministic domain logic for A Máquina Mente — Hub de Soluções Abertas.
 * Zero DOM dependencies so every function runs cleanly in Node unit tests.
 */

export function normalizeText(str) {
	return String(str || "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim();
}

function formatCodeRange(items) {
	if (items.length === 0) return "";
	const first = items[0].code;
	const last = items[items.length - 1].code;
	return first === last ? first : `${first} a ${last}`;
}

export function filterCatalog(
	rawQuery,
	status,
	availableProjects,
	roadmapProjects,
) {
	const query = normalizeText(rawQuery);
	const availableList = Array.isArray(availableProjects)
		? availableProjects
		: [];
	let matchingAvailable = [];
	if (status === "all" || status === "available") {
		matchingAvailable = availableList.filter((proj) => {
			if (!query) return true;
			const haystack = normalizeText(
				`${proj.code} ${proj.title} ${proj.summary || ""} ${proj.keywords}`,
			);
			return haystack.includes(query);
		});
	}

	let matchingUpcoming = [];
	if (status === "all" || status === "upcoming") {
		matchingUpcoming = roadmapProjects.filter((proj) => {
			if (!query) return true;
			const haystack = normalizeText(
				`${proj.code} ${proj.title} ${proj.description} ${proj.platform} ${proj.keywords}`,
			);
			return haystack.includes(query);
		});
	}

	const showUpcomingInCatalog =
		(status === "upcoming" || query.length > 0) && matchingUpcoming.length > 0;
	const totalMatches = matchingAvailable.length + matchingUpcoming.length;

	return {
		query,
		matchingAvailable,
		matchingUpcoming,
		showUpcomingInCatalog,
		totalMatches,
	};
}

export function filterRoadmap(wave, roadmapProjects) {
	const filtered = roadmapProjects.filter((item) => {
		if (wave === "all") return true;
		return item.wave === wave;
	});

	const count = filtered.length;
	const range = formatCodeRange(filtered);
	const plural = count === 1 ? "projeto" : "projetos";
	let countLabel = `Exibindo ${count} ${plural} mapeados (${range})`;
	if (wave === "launch") {
		countLabel = `Exibindo ${count} ${plural} da Onda de Lançamento (${range})`;
	} else if (wave === "backlog") {
		countLabel = `Exibindo ${count} ${plural} do Backlog Inicial (${range})`;
	}
	if (count === 0) {
		countLabel = "Nenhum projeto nesta onda";
	}

	return { filtered, countLabel };
}

export function compileDiagnosticSummary({
	bottleneck,
	environment,
	impact,
	proof,
	contactName,
	contactHours,
}) {
	const bottleneckVal = String(bottleneck || "").trim();
	const proofVal = String(proof || "").trim();
	const impactVal = String(impact || "").trim();
	const nameVal = String(contactName || "").trim();
	const hoursVal = String(contactHours || "").trim();
	const envVal = String(environment || "").trim() || "Ainda não sei";

	const missingBottleneck = bottleneckVal.length === 0;
	const missingProof = proofVal.length === 0;

	if (missingBottleneck || missingProof) {
		return {
			valid: false,
			errors: { bottleneck: missingBottleneck, proof: missingProof },
			text: "",
		};
	}

	const lines = [
		"=== TRIAGEM SOB MEDIDA · A MÁQUINA MENTE ===",
		"",
		"1. Gargalo atual na operação:",
		"   " + bottleneckVal,
		"",
		"2. Ambiente onde precisa rodar:",
		"   " + envVal,
		"",
		"3. Impacto prático hoje:",
		"   " + (impactVal || "Não informado"),
		"",
		"4. Resultado verificável esperado (critério de aceite):",
		"   " + proofVal,
		"",
		"5. Contexto / contato opcional:",
		"   Identificação: " + (nameVal || "Não informada"),
		"   Horário comercial preferencial: " + (hoursVal || "Não informado"),
		"",
		"Condição padrão: Execução somente mediante contrato simples de escopo fechado,",
		"critérios binários observáveis, limite de revisões e entrega pronta para rodar.",
	];

	return {
		valid: true,
		errors: { bottleneck: false, proof: false },
		text: lines.join("\n"),
	};
}

export function formatBRL(num) {
	return "R$ " + num.toFixed(2).replace(".", ",");
}

export function parseCustomBRL(raw) {
	if (!raw) return Number.NaN;
	let cleaned = String(raw).trim().replace(/\s+/g, "");
	if (cleaned.includes(",") && cleaned.includes(".")) {
		cleaned = cleaned.replace(/\./g, "").replace(",", ".");
	} else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
		cleaned = cleaned.replace(/\./g, "");
	} else {
		cleaned = cleaned.replace(",", ".");
	}
	if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return Number.NaN;
	return Number.parseFloat(cleaned);
}

export function resolveSupportSummary({
	selectedOption,
	customRaw,
	optedIn,
	displayName,
}) {
	const amountNum =
		selectedOption === "custom"
			? parseCustomBRL(customRaw)
			: Number.parseFloat(selectedOption);

	if (Number.isNaN(amountNum) || amountNum <= 0) {
		return { valid: false, amountNum: Number.NaN, recognitionSummary: "" };
	}

	const typedName = String(displayName || "").trim();
	let recognitionSummary =
		"Anônimo por padrão (nenhum nome será exibido publicamente)";
	if (optedIn) {
		recognitionSummary = typedName
			? `Exibição pública autorizada como "${typedName}"`
			: "Opt-in marcado, porém sem nome preenchido (permanecerá sem identificação nominal)";
	}

	return {
		valid: true,
		amountNum,
		formattedAmount: formatBRL(amountNum),
		recognitionSummary,
	};
}

export function resolveSiblingToolUrl(pageHref, relativePath) {
	return new URL(relativePath, pageHref).href;
}

export function isHubScopedNavigation(requestUrl, scopeUrl) {
	const req = requestUrl instanceof URL ? requestUrl : new URL(requestUrl);
	const scope = scopeUrl instanceof URL ? scopeUrl : new URL(scopeUrl);
	const scopePath = scope.pathname.endsWith("/")
		? scope.pathname
		: `${scope.pathname}/`;
	const scopeNoSlash = scopePath.slice(0, -1);
	return (
		req.pathname === scopePath ||
		req.pathname === `${scopePath}index.html` ||
		(scopeNoSlash.length > 0 && req.pathname === scopeNoSlash)
	);
}

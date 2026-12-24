import {
	ANCHORING_METRICS,
	SUPPORT_AMOUNT_DEFAULT,
	SUPPORT_CONFIRMATION_NOTE,
} from "../data/hub_data.js";
import { formatBRL, resolveSupportSummary } from "../core/hub_logic.js";
import { createEl, syncPressedGroup } from "./dom_utils.js";

function collectSupportElements() {
	return {
		anchoringBtns: Array.from(
			document.querySelectorAll("[data-anchoring-mode]"),
		),
		metricAvg: document.getElementById("metric-avg"),
		metricMax: document.getElementById("metric-max"),
		metricCount: document.getElementById("metric-count"),
		anchoringBadge: document.getElementById("anchoring-state-badge"),
		amountPills: Array.from(document.querySelectorAll("[data-support-amount]")),
		customWrap: document.getElementById("custom-amount-container"),
		customInput: document.getElementById("custom-brl-input"),
		amountErr: document.getElementById("support-amount-err"),
		optIn: document.getElementById("optin-public-name"),
		recognitionBadge: document.getElementById("recognition-status-badge"),
		nameFields: document.getElementById("public-name-fields"),
		nameInput: document.getElementById("supporter-public-name"),
		creditPreview: document.getElementById("supporter-credit-preview"),
		prepareBtn: document.getElementById("prepare-support-btn"),
		confirmBox: document.getElementById("support-confirmation-box"),
	};
}

function renderAnchoringMetrics(els, mode) {
	const cfg =
		mode === "populated"
			? ANCHORING_METRICS.populated
			: ANCHORING_METRICS.initial;
	syncPressedGroup(
		els.anchoringBtns,
		(btn) => btn.getAttribute("data-anchoring-mode") === mode,
	);
	if (els.metricAvg) els.metricAvg.textContent = formatBRL(cfg.avg);
	if (els.metricMax) els.metricMax.textContent = formatBRL(cfg.max);
	if (els.metricCount) els.metricCount.textContent = String(cfg.count);
	if (!els.anchoringBadge) return;

	els.anchoringBadge.className = cfg.badgeClass;
	if (cfg.withDot) {
		const dot = createEl("span", "status-dot");
		dot.setAttribute("aria-hidden", "true");
		els.anchoringBadge.replaceChildren(
			dot,
			document.createTextNode(cfg.badgeText),
		);
	} else {
		els.anchoringBadge.textContent = cfg.badgeText;
	}
}

function renderCreditPreview(els, typedName) {
	if (!els.creditPreview) return;
	if (typedName.length > 0) {
		els.creditPreview.replaceChildren(
			document.createTextNode("Prévia na lista pública de apoiadores: "),
			createEl("strong", "", typedName),
		);
		return;
	}
	els.creditPreview.replaceChildren(
		document.createTextNode("Prévia na lista pública: "),
		createEl("strong", "", "Apoiador(a) verificado(a) sem nome informado"),
		document.createTextNode(" (preencha o campo acima para exibir seu nome)"),
	);
}

function renderRecognitionState(els) {
	const isOptedIn = Boolean(els.optIn?.checked);
	if (els.confirmBox) els.confirmBox.hidden = true;
	if (!isOptedIn) {
		if (els.recognitionBadge) {
			els.recognitionBadge.className = "status-pill";
			els.recognitionBadge.textContent = "Reconhecimento: Anônimo por padrão";
		}
		if (els.nameFields) els.nameFields.hidden = true;
		return;
	}
	if (els.recognitionBadge) {
		els.recognitionBadge.className = "status-pill status-pill--accent";
		els.recognitionBadge.textContent =
			"Reconhecimento: Exibição pública autorizada (Opt-In)";
	}
	if (els.nameFields) els.nameFields.hidden = false;
	renderCreditPreview(els, els.nameInput?.value.trim() || "");
}

function renderConfirmationSummary(confirmBox, result) {
	if (!confirmBox) return;
	const heading = createEl(
		"strong",
		"",
		"Configuração de apoio voluntário pronta",
	);
	const amountRow = document.createElement("div");
	amountRow.append(
		document.createTextNode("Valor selecionado: "),
		createEl("strong", "", result.formattedAmount),
		document.createTextNode(
			" (apoio voluntário, sem vínculo com acesso às ferramentas)",
		),
	);
	const privacyRow = document.createElement("div");
	privacyRow.append(
		document.createTextNode("Privacidade escolhida: "),
		createEl("strong", "", result.recognitionSummary),
	);
	const note = createEl(
		"div",
		"support-prototype-note",
		SUPPORT_CONFIRMATION_NOTE,
	);
	confirmBox.replaceChildren(heading, amountRow, privacyRow, note);
	confirmBox.hidden = false;
}

export function initSupportModule() {
	const els = collectSupportElements();
	let selectedAmount = SUPPORT_AMOUNT_DEFAULT;

	els.anchoringBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			renderAnchoringMetrics(
				els,
				btn.getAttribute("data-anchoring-mode") || "initial",
			);
		});
	});

	els.amountPills.forEach((pill) => {
		pill.addEventListener("click", () => {
			selectedAmount =
				pill.getAttribute("data-support-amount") || SUPPORT_AMOUNT_DEFAULT;
			syncPressedGroup(els.amountPills, (p) => p === pill);
			if (els.amountErr) els.amountErr.hidden = true;
			if (els.confirmBox) els.confirmBox.hidden = true;
			if (els.customWrap) els.customWrap.hidden = selectedAmount !== "custom";
			if (selectedAmount === "custom") els.customInput?.focus();
		});
	});

	els.customInput?.addEventListener("input", () => {
		if (els.amountErr) els.amountErr.hidden = true;
	});

	if (els.optIn) {
		els.optIn.checked = false;
		els.optIn.addEventListener("change", () => renderRecognitionState(els));
	}
	els.nameInput?.addEventListener("input", () => renderRecognitionState(els));

	els.prepareBtn?.addEventListener("click", () => {
		const result = resolveSupportSummary({
			selectedOption: selectedAmount,
			customRaw: els.customInput?.value || "",
			optedIn: Boolean(els.optIn?.checked),
			displayName: els.nameInput?.value || "",
		});
		if (!result.valid) {
			if (els.amountErr) els.amountErr.hidden = false;
			if (els.confirmBox) els.confirmBox.hidden = true;
			els.customInput?.focus();
			return;
		}
		if (els.amountErr) els.amountErr.hidden = true;
		renderConfirmationSummary(els.confirmBox, result);
	});
}

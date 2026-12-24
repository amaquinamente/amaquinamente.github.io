import {
	SITE_CONFIG,
	SUPPORT_AMOUNT_DEFAULT,
	SUPPORT_CONFIRMATION_NOTE,
} from "../data/hub_data.js";
import { resolveSupportSummary } from "../core/hub_logic.js";
import { createEl, syncPressedGroup } from "./dom_utils.js";

function collectSupportElements() {
	return {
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
	const children = [heading, amountRow, privacyRow, note];
	const supportUrl = SITE_CONFIG.externalUrls.voluntarySupport;
	if (supportUrl) {
		const actionRow = document.createElement("div");
		const livepixLink = createEl(
			"a",
			"btn btn-primary btn-sm",
			"Abrir página de apoio no LivePix",
		);
		livepixLink.href = supportUrl;
		livepixLink.target = "_blank";
		livepixLink.rel = "noopener noreferrer";
		livepixLink.id = "livepix-support-link";
		actionRow.appendChild(livepixLink);
		children.push(actionRow);
	}
	confirmBox.replaceChildren(...children);
	confirmBox.hidden = false;
}

export function initSupportModule() {
	const els = collectSupportElements();
	let selectedAmount = SUPPORT_AMOUNT_DEFAULT;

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

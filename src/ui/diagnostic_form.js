import { DIAGNOSTIC_ENV_DEFAULT, SITE_CONFIG } from "../data/hub_data.js";
import { compileDiagnosticSummary } from "../core/hub_logic.js";
import { copyTextSafe, setFieldError, syncPressedGroup } from "./dom_utils.js";

function collectDiagnosticElements() {
	return {
		form: document.getElementById("diagnostic-form"),
		envPills: Array.from(document.querySelectorAll("[data-diag-env]")),
		bottleneck: document.getElementById("diag-bottleneck"),
		impact: document.getElementById("diag-impact"),
		proof: document.getElementById("diag-proof"),
		name: document.getElementById("diag-contact-name"),
		hours: document.getElementById("diag-contact-hours"),
		bottleneckErr: document.getElementById("diag-bottleneck-err"),
		proofErr: document.getElementById("diag-proof-err"),
		outputContainer: document.getElementById("diagnostic-output-container"),
		outputPre: document.getElementById("diagnostic-output-pre"),
		clearBtn: document.getElementById("diag-clear-btn"),
		copyBtn: document.getElementById("copy-diagnostic-btn"),
		telegramBtn: document.getElementById("send-telegram-diag-btn"),
	};
}

function handleDiagnosticSubmit(els, selectedEnv, onCompiled) {
	const compiled = compileDiagnosticSummary({
		bottleneck: els.bottleneck?.value || "",
		environment: selectedEnv,
		impact: els.impact?.value || "",
		proof: els.proof?.value || "",
		contactName: els.name?.value || "",
		contactHours: els.hours?.value || "",
	});

	setFieldError(els.bottleneck, els.bottleneckErr, compiled.errors.bottleneck);
	setFieldError(els.proof, els.proofErr, compiled.errors.proof);

	if (!compiled.valid) {
		const target = compiled.errors.bottleneck ? els.bottleneck : els.proof;
		target?.focus();
		return;
	}

	onCompiled(compiled.text);
	if (els.outputPre && els.outputContainer) {
		els.outputPre.textContent = compiled.text;
		els.outputContainer.hidden = false;
		if (els.copyBtn) els.copyBtn.textContent = "Copiar diagnóstico";
	}
}

export function initDiagnosticForm(openModalWithConfig) {
	const els = collectDiagnosticElements();
	let selectedEnv = DIAGNOSTIC_ENV_DEFAULT;
	let lastCompiled = "";

	els.envPills.forEach((pill) => {
		pill.addEventListener("click", () => {
			selectedEnv =
				pill.getAttribute("data-diag-env") || DIAGNOSTIC_ENV_DEFAULT;
			syncPressedGroup(els.envPills, (p) => p === pill);
		});
	});

	els.bottleneck?.addEventListener("input", () => {
		if (els.bottleneck.value.trim().length > 0) {
			setFieldError(els.bottleneck, els.bottleneckErr, false);
		}
	});
	els.proof?.addEventListener("input", () => {
		if (els.proof.value.trim().length > 0) {
			setFieldError(els.proof, els.proofErr, false);
		}
	});

	els.form?.addEventListener("submit", (e) => {
		e.preventDefault();
		handleDiagnosticSubmit(els, selectedEnv, (text) => {
			lastCompiled = text;
		});
	});

	els.clearBtn?.addEventListener("click", () => {
		els.form?.reset();
		selectedEnv = DIAGNOSTIC_ENV_DEFAULT;
		syncPressedGroup(
			els.envPills,
			(p) => p.getAttribute("data-diag-env") === DIAGNOSTIC_ENV_DEFAULT,
		);
		setFieldError(els.bottleneck, els.bottleneckErr, false);
		setFieldError(els.proof, els.proofErr, false);
		lastCompiled = "";
		if (els.outputContainer) els.outputContainer.hidden = true;
	});

	els.copyBtn?.addEventListener("click", () => {
		if (!lastCompiled) return;
		copyTextSafe(lastCompiled, (ok) => {
			els.copyBtn.textContent = ok
				? "Diagnóstico copiado ✓"
				: "Selecione o texto acima para copiar";
			window.setTimeout(() => {
				els.copyBtn.textContent = "Copiar diagnóstico";
			}, 2600);
		});
	});

	els.telegramBtn?.addEventListener("click", () => {
		if (!lastCompiled) return;
		const telegramUrl = SITE_CONFIG.externalUrls.telegramCommunity;
		copyTextSafe(lastCompiled, () => {
			openModalWithConfig(
				{
					title: "Encaminhar Triagem pelo Telegram",
					badge: "Resumo Copiado",
					description:
						"Seu resumo estruturado já foi copiado para a área de transferência. Abra o canal oficial da A Máquina Mente no Telegram para colar o diagnóstico sem formulários externos nem cadastro.",
					routeText:
						telegramUrl ||
						"Destino de triagem: Canal Oficial Telegram — A Máquina Mente",
					copyValue: lastCompiled,
					copyButtonLabel: "Copiar diagnóstico novamente",
					actionUrl: telegramUrl,
					actionLabel: "Abrir Telegram oficial",
					note: "Nenhum dado foi enviado automaticamente a servidores terceiros.",
				},
				els.telegramBtn,
			);
		});
	});
}

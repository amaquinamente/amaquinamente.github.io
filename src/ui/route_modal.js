import { ROADMAP_PROJECTS, ROUTE_CONFIGS } from "../data/hub_data.js";
import { copyTextSafe } from "./dom_utils.js";

function collectModalElements() {
	return {
		backdrop: document.getElementById("route-feedback-modal"),
		title: document.getElementById("modal-title"),
		badge: document.getElementById("modal-badge"),
		desc: document.getElementById("modal-description"),
		route: document.getElementById("modal-route-display"),
		note: document.getElementById("modal-note"),
		copyBtn: document.getElementById("modal-copy-btn"),
		actionLink: document.getElementById("modal-action-link"),
		closeBtn: document.getElementById("modal-close-btn"),
	};
}

function syncModalActionLink(els, cfg) {
	if (!els.actionLink) return;
	if (cfg.actionUrl) {
		els.actionLink.href = cfg.actionUrl;
		els.actionLink.textContent = cfg.actionLabel || "Abrir destino oficial";
		els.actionLink.hidden = false;
		els.closeBtn?.classList.remove("btn-primary");
		return;
	}
	els.actionLink.removeAttribute("href");
	els.actionLink.hidden = true;
	els.closeBtn?.classList.add("btn-primary");
}

function buildVoteModalConfig(projectId) {
	const proj = ROADMAP_PROJECTS.find((item) => item.id === projectId);
	if (!proj) return null;
	const snippet = `Meu voto para a fila aberta: ${proj.code} — ${proj.title}`;
	return {
		title: `Votar na Prioridade ${proj.code}`,
		badge: proj.waveLabel,
		description:
			"Copie a linha abaixo para registrar seu voto nos comentários do vídeo mais recente no YouTube ou nas enquetes da comunidade aberta no Telegram.",
		routeText: snippet,
		copyValue: snippet,
		copyButtonLabel: `Copiar meu voto (${proj.code})`,
		note: "Quanto mais relatos reais de uso cotidiano um problema recebe, mais rápido ele sobe na fila gratuita.",
	};
}

export function initRouteModal() {
	const els = collectModalElements();
	let activeCopyText = "";
	let lastFocused = null;

	const openModal = (cfg, triggerEl) => {
		if (!els.backdrop || !cfg) return;
		lastFocused = triggerEl || document.activeElement;
		if (els.title) els.title.textContent = cfg.title;
		if (els.badge) els.badge.textContent = cfg.badge;
		if (els.desc) els.desc.textContent = cfg.description;
		if (els.route) els.route.textContent = cfg.routeText;
		if (els.note) els.note.textContent = cfg.note || "";
		activeCopyText = cfg.copyValue || cfg.routeText || "";
		if (els.copyBtn) {
			const label = cfg.copyButtonLabel || "Copiar referência";
			els.copyBtn.textContent = label;
			els.copyBtn.setAttribute("data-default-label", label);
		}
		syncModalActionLink(els, cfg);
		els.backdrop.hidden = false;
		els.closeBtn?.focus();
	};

	const closeModal = () => {
		if (!els.backdrop || els.backdrop.hidden) return;
		els.backdrop.hidden = true;
		if (lastFocused && typeof lastFocused.focus === "function") {
			lastFocused.focus();
		}
	};

	document.addEventListener("click", (e) => {
		const routeTrigger = e.target.closest("[data-route-modal]");
		if (routeTrigger) {
			const key = routeTrigger.getAttribute("data-route-modal");
			if (key && ROUTE_CONFIGS[key])
				openModal(ROUTE_CONFIGS[key], routeTrigger);
			return;
		}
		const voteTrigger = e.target.closest("[data-vote-project]");
		if (!voteTrigger) return;
		const id = Number.parseInt(
			voteTrigger.getAttribute("data-vote-project"),
			10,
		);
		const cfg = buildVoteModalConfig(id);
		if (cfg) openModal(cfg, voteTrigger);
	});

	els.closeBtn?.addEventListener("click", closeModal);
	els.backdrop?.addEventListener("click", (e) => {
		if (e.target === els.backdrop) closeModal();
	});
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && els.backdrop && !els.backdrop.hidden) {
			closeModal();
		}
	});
	els.copyBtn?.addEventListener("click", () => {
		if (!activeCopyText) return;
		const defaultLabel =
			els.copyBtn.getAttribute("data-default-label") || "Copiar referência";
		copyTextSafe(activeCopyText, (ok) => {
			els.copyBtn.textContent = ok ? "Copiado ✓" : "Copie manualmente acima";
			window.setTimeout(() => {
				els.copyBtn.textContent = defaultLabel;
			}, 2200);
		});
	});

	return openModal;
}

import { initCatalogAndRoadmap } from "./ui/catalog_and_roadmap.js";
import { initDiagnosticForm } from "./ui/diagnostic_form.js";
import { initRouteModal } from "./ui/route_modal.js";
import { initSupportModule } from "./ui/support_module.js";
import { initThemeAndNav } from "./ui/theme_and_nav.js";

function reportRuntimeError(msg) {
	const banner = document.getElementById("runtime-error-banner");
	const textEl = document.getElementById("runtime-error-message");
	if (banner && textEl) {
		textEl.textContent = String(msg || "Falha inesperada na inicialização.");
		banner.hidden = false;
	}
}

window.addEventListener("error", (e) => {
	reportRuntimeError(e?.message || "Erro de script em tempo de execução.");
});

window.addEventListener("unhandledrejection", (e) => {
	const reason = e?.reason
		? e.reason.message || String(e.reason)
		: "Promessa rejeitada sem tratamento.";
	reportRuntimeError(reason);
});

function registerOfflineServiceWorker() {
	if (
		!("serviceWorker" in navigator) ||
		(window.location.protocol !== "https:" &&
			window.location.hostname !== "localhost" &&
			window.location.hostname !== "127.0.0.1")
	) {
		return;
	}
	window.addEventListener("load", () => {
		navigator.serviceWorker.register("./sw.js").catch(() => {
			/* Fail silently on restricted offline/sandbox origins */
		});
	});
}

try {
	initThemeAndNav();
	const openModal = initRouteModal();
	initCatalogAndRoadmap();
	initDiagnosticForm(openModal);
	initSupportModule();
	registerOfflineServiceWorker();
} catch (initErr) {
	reportRuntimeError(initErr?.message || String(initErr));
}

import { AVAILABLE_PROJECTS, ROADMAP_PROJECTS } from "../data/hub_data.js";
import { filterCatalog, filterRoadmap } from "../core/hub_logic.js";
import { createEl, syncPressedGroup } from "./dom_utils.js";

function createRoadmapCardElement(item) {
	const article = createEl("article", "card project-card");
	article.setAttribute("aria-label", `Projeto ${item.code} — ${item.title}`);

	const top = createEl("div", "project-card-top");
	const badges = createEl("div", "project-card-badges");
	badges.appendChild(createEl("span", "project-id-tag", item.code));

	const badgeClass =
		item.wave === "launch" ? "status-pill status-pill--warn" : "status-pill";
	const badge = createEl("span", badgeClass);
	if (item.wave === "launch") {
		const dot = createEl("span", "status-dot");
		dot.setAttribute("aria-hidden", "true");
		badge.appendChild(dot);
	}
	badge.appendChild(document.createTextNode(item.waveLabel));
	badges.appendChild(badge);

	top.appendChild(badges);
	top.appendChild(createEl("h3", "project-card-title", item.title));
	top.appendChild(createEl("p", "project-card-desc", item.description));

	const footer = createEl("div", "project-card-footer");
	footer.appendChild(createEl("span", "platform-tag", item.platform));

	const voteBtn = createEl(
		"button",
		"btn btn-subtle btn-sm",
		"Votar neste problema",
	);
	voteBtn.type = "button";
	voteBtn.setAttribute("data-vote-project", String(item.id));
	footer.appendChild(voteBtn);

	article.appendChild(top);
	article.appendChild(footer);
	return article;
}

function initAccordions() {
	for (const howtoBtn of document.querySelectorAll(".howto-trigger")) {
		const panelId = howtoBtn.getAttribute("aria-controls");
		const howtoPanel = panelId ? document.getElementById(panelId) : null;
		if (!howtoPanel) continue;

		howtoBtn.addEventListener("click", () => {
			const expanded = howtoBtn.getAttribute("aria-expanded") === "true";
			howtoBtn.setAttribute("aria-expanded", expanded ? "false" : "true");
			howtoPanel.hidden = expanded;
		});
	}
}

function updateUpcomingMatches(result, wrap, grid, label) {
	if (!wrap || !grid || !label) return;
	if (!result.showUpcomingInCatalog) {
		grid.replaceChildren();
		wrap.hidden = true;
		return;
	}
	const count = result.matchingUpcoming.length;
	label.textContent =
		count === 1
			? "1 projeto correspondente na Agenda Pública (Em breve)"
			: `${count} projetos correspondentes na Agenda Pública (Em breve)`;
	grid.replaceChildren(
		...result.matchingUpcoming.map(createRoadmapCardElement),
	);
	wrap.hidden = false;
}

export function initCatalogAndRoadmap() {
	initAccordions();

	const searchInput = document.getElementById("catalog-search-input");
	const searchClearBtn = document.getElementById("catalog-search-clear");
	const statusButtons = Array.from(
		document.querySelectorAll("[data-catalog-status]"),
	);
	const availableCards = AVAILABLE_PROJECTS.map((proj) => ({
		id: proj.id,
		el: document.getElementById(proj.cardId),
	}));
	const upcomingWrap = document.getElementById("catalog-upcoming-matches");
	const upcomingLabel = document.getElementById(
		"catalog-upcoming-matches-label",
	);
	const upcomingGrid = document.getElementById("catalog-upcoming-grid");
	const emptyState = document.getElementById("catalog-empty-state");
	const resetBtn = document.getElementById("catalog-reset-btn");

	let currentStatus = "all";
	const renderCatalog = () => {
		const rawQuery = searchInput ? searchInput.value : "";
		if (searchClearBtn) searchClearBtn.hidden = rawQuery.length === 0;
		const result = filterCatalog(
			rawQuery,
			currentStatus,
			AVAILABLE_PROJECTS,
			ROADMAP_PROJECTS,
		);
		const visibleIds = new Set(result.matchingAvailable.map((p) => p.id));
		for (const card of availableCards) {
			if (card.el) card.el.hidden = !visibleIds.has(card.id);
		}
		updateUpcomingMatches(result, upcomingWrap, upcomingGrid, upcomingLabel);
		if (emptyState) emptyState.hidden = result.totalMatches > 0;
	};

	statusButtons.forEach((btn) => {
		btn.addEventListener("click", () => {
			currentStatus = btn.getAttribute("data-catalog-status") || "all";
			syncPressedGroup(statusButtons, (b) => b === btn);
			renderCatalog();
		});
	});

	searchInput?.addEventListener("input", renderCatalog);
	searchClearBtn?.addEventListener("click", () => {
		if (!searchInput) return;
		searchInput.value = "";
		searchInput.focus();
		renderCatalog();
	});
	resetBtn?.addEventListener("click", () => {
		if (!searchInput) return;
		searchInput.value = "";
		currentStatus = "all";
		syncPressedGroup(
			statusButtons,
			(b) => b.getAttribute("data-catalog-status") === "all",
		);
		renderCatalog();
		searchInput.focus();
	});

	renderCatalog();
	initRoadmapWaves();
}

function initRoadmapWaves() {
	const waveButtons = Array.from(
		document.querySelectorAll("[data-wave-filter]"),
	);
	const gridEl = document.getElementById("roadmap-cards-grid");
	const countLabel = document.getElementById("roadmap-count-label");
	let currentWave = "all";

	const render = () => {
		const { filtered, countLabel: text } = filterRoadmap(
			currentWave,
			ROADMAP_PROJECTS,
		);
		gridEl?.replaceChildren(...filtered.map(createRoadmapCardElement));
		if (countLabel) countLabel.textContent = text;
	};

	waveButtons.forEach((btn) => {
		btn.addEventListener("click", () => {
			currentWave = btn.getAttribute("data-wave-filter") || "all";
			syncPressedGroup(waveButtons, (b) => b === btn);
			render();
		});
	});

	render();

	const jumpBtn = document.getElementById("jump-to-diagnostic-btn");
	const diagInput = document.getElementById("diag-bottleneck");
	jumpBtn?.addEventListener("click", () => {
		window.setTimeout(() => diagInput?.focus({ preventScroll: true }), 350);
	});
}

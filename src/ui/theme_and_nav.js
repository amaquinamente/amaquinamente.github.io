import { SECTION_IDS } from "../data/hub_data.js";
import { syncPressedGroup } from "./dom_utils.js";

function readStoredThemePref() {
	try {
		const val = window.localStorage.getItem("amm_theme_pref");
		if (val === "light" || val === "dark" || val === "system") return val;
	} catch {
		/* Storage blocked in restricted environments */
	}
	return document.documentElement.getAttribute("data-theme-pref") || "system";
}

function applyThemePreference(pref, persist, darkMediaQuery, themeButtons) {
	const prefersDark = darkMediaQuery ? darkMediaQuery.matches : false;
	const resolved = pref === "system" ? (prefersDark ? "dark" : "light") : pref;
	document.documentElement.setAttribute("data-theme", resolved);
	document.documentElement.setAttribute("data-theme-pref", pref);

	if (persist) {
		try {
			window.localStorage.setItem("amm_theme_pref", pref);
		} catch {
			/* Ignore storage quota/sandbox restrictions */
		}
	}

	syncPressedGroup(
		themeButtons,
		(btn) => btn.getAttribute("data-theme-option") === pref,
	);
}

export function initThemeAndNav() {
	const themeButtons = Array.from(
		document.querySelectorAll("[data-theme-option]"),
	);
	const darkMediaQuery = window.matchMedia
		? window.matchMedia("(prefers-color-scheme: dark)")
		: null;

	themeButtons.forEach((btn) => {
		btn.addEventListener("click", () => {
			applyThemePreference(
				btn.getAttribute("data-theme-option"),
				true,
				darkMediaQuery,
				themeButtons,
			);
		});
	});

	if (darkMediaQuery) {
		const onSystemChange = () => {
			if (readStoredThemePref() === "system") {
				applyThemePreference("system", false, darkMediaQuery, themeButtons);
			}
		};
		if (typeof darkMediaQuery.addEventListener === "function") {
			darkMediaQuery.addEventListener("change", onSystemChange);
		} else if (typeof darkMediaQuery.addListener === "function") {
			darkMediaQuery.addListener(onSystemChange);
		}
	}

	applyThemePreference(
		readStoredThemePref(),
		false,
		darkMediaQuery,
		themeButtons,
	);
	initNavHighlight();
}

function initNavHighlight() {
	const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
	const setActiveNav = (id) => {
		navLinks.forEach((link) => {
			if (link.getAttribute("data-nav-link") === id) {
				link.setAttribute("aria-current", "true");
			} else {
				link.removeAttribute("aria-current");
			}
		});
	};

	navLinks.forEach((link) => {
		link.addEventListener("click", () => {
			const targetId = link.getAttribute("data-nav-link");
			if (targetId) setActiveNav(targetId);
		});
	});

	if (!("IntersectionObserver" in window)) return;
	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting && entry.target && entry.target.id) {
					setActiveNav(entry.target.id);
				}
			});
		},
		{ rootMargin: "-22% 0px -60% 0px", threshold: 0.05 },
	);
	SECTION_IDS.forEach((id) => {
		const el = document.getElementById(id);
		if (el) observer.observe(el);
	});
}

(function () {
	try {
		var saved = null;
		try {
			saved = window.localStorage.getItem("amm_theme_pref");
		} catch (storageErr) {
			saved = null;
		}
		var pref =
			saved === "light" || saved === "dark" || saved === "system"
				? saved
				: "system";
		var prefersDark =
			window.matchMedia &&
			window.matchMedia("(prefers-color-scheme: dark)").matches;
		var resolved = pref === "system" ? (prefersDark ? "dark" : "light") : pref;
		document.documentElement.setAttribute("data-theme", resolved);
		document.documentElement.setAttribute("data-theme-pref", pref);
	} catch (err) {
		document.documentElement.setAttribute("data-theme", "light");
	}
})();

export function createEl(tag, className, textContent) {
	const el = document.createElement(tag);
	if (className) el.className = className;
	if (typeof textContent === "string") el.textContent = textContent;
	return el;
}

export function setFieldError(inputEl, errEl, hasError) {
	if (!inputEl || !errEl) return;
	if (hasError) {
		inputEl.setAttribute("aria-invalid", "true");
		errEl.hidden = false;
	} else {
		inputEl.removeAttribute("aria-invalid");
		errEl.hidden = true;
	}
}

export function fallbackCopy(text, onDone) {
	try {
		const ta = createEl("textarea", "sr-copy-buffer");
		ta.value = text;
		ta.setAttribute("readonly", "");
		document.body.appendChild(ta);
		ta.select();
		document.execCommand("copy");
		document.body.removeChild(ta);
		onDone(true);
	} catch {
		onDone(false);
	}
}

export function copyTextSafe(text, onDone) {
	if (
		navigator.clipboard &&
		typeof navigator.clipboard.writeText === "function"
	) {
		navigator.clipboard
			.writeText(text)
			.then(() => onDone(true))
			.catch(() => fallbackCopy(text, onDone));
		return;
	}
	fallbackCopy(text, onDone);
}

export function syncPressedGroup(buttons, predicate) {
	buttons.forEach((btn) => {
		btn.setAttribute("aria-pressed", predicate(btn) ? "true" : "false");
	});
}

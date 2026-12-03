// Shared by every search trigger and the keyboard shortcut; one dialog is rendered in the docs layout.
export const palette = $state({ open: false });

let returnTo: HTMLElement | null = null;

export function openPalette(from?: HTMLElement | null) {
	const active = document.activeElement;
	returnTo = from ?? (active instanceof HTMLElement ? active : null);
	palette.open = true;
}

export function closePalette() {
	palette.open = false;
}

// Hands back the element to refocus and forgets it, so a navigation does not pull focus back.
export function takeReturnFocus(): HTMLElement | null {
	const el = returnTo;
	returnTo = null;
	return el;
}

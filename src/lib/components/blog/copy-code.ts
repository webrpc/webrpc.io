const COPIED_MS = 2000;

// Event delegation: one listener covers every code block {@html} renders into the article.
export function copyCodeButtons(announce: (message: string) => void) {
	return (root: HTMLElement) => {
		const timers = new Map<HTMLButtonElement, ReturnType<typeof setTimeout>>();
		// A clipboard write can resolve after the article unmounts; late results must not touch the DOM.
		let aborted = false;

		// Shows the copied or failed state on the icon button, then restores it.
		const flash = (button: HTMLButtonElement, state: 'copied' | 'failed') => {
			clearTimeout(timers.get(button));
			button.dataset.state = state;
			button.ariaLabel = state === 'copied' ? 'Copied' : 'Copy failed';
			timers.set(
				button,
				setTimeout(() => {
					delete button.dataset.state;
					button.ariaLabel = 'Copy code';
					timers.delete(button);
				}, COPIED_MS)
			);
		};

		const onClick = async (event: MouseEvent) => {
			const target = event.target instanceof Element ? event.target : null;
			const button = target?.closest<HTMLButtonElement>('button[data-copy]');
			const code = button?.closest('figure.code')?.querySelector('pre');
			if (!button || !code) return;

			try {
				if (!navigator.clipboard) throw new Error('no clipboard');
				await navigator.clipboard.writeText(code.textContent ?? '');
			} catch {
				if (aborted) return;
				flash(button, 'failed');
				announce('Copy failed. Select the code and copy it by hand.');
				return;
			}
			if (aborted) return;

			flash(button, 'copied');
			announce('Code copied to clipboard');
		};

		const handler = (event: MouseEvent) => void onClick(event);
		root.addEventListener('click', handler);
		return () => {
			aborted = true;
			root.removeEventListener('click', handler);
			timers.forEach((timer) => clearTimeout(timer));
			timers.clear();
		};
	};
}

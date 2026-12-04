export interface MagneticOptions {
	radius?: number;
	strengthX?: number;
	strengthY?: number;
}

export function magnetic(node: HTMLElement, options: MagneticOptions = {}) {
	if (typeof window === 'undefined') return {};

	const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (!fine || reduce) return {};

	let radius = options.radius ?? 110;
	let strengthX = options.strengthX ?? 0.22;
	let strengthY = options.strengthY ?? 0.3;

	function onPointerMove(e: PointerEvent) {
		const rect = node.getBoundingClientRect();
		const dx = e.clientX - (rect.left + rect.width / 2);
		const dy = e.clientY - (rect.top + rect.height / 2);
		if (Math.hypot(dx, dy) < radius) {
			node.style.transform = `translate3d(${dx * strengthX}px, ${dy * strengthY}px, 0)`;
		} else if (node.style.transform) {
			node.style.transform = '';
		}
	}

	function onPointerLeave() {
		if (node.style.transform) {
			node.style.transform = '';
		}
	}

	window.addEventListener('pointermove', onPointerMove, { passive: true });
	document.addEventListener('pointerleave', onPointerLeave);

	return {
		update(next: MagneticOptions = {}) {
			radius = next.radius ?? 110;
			strengthX = next.strengthX ?? 0.22;
			strengthY = next.strengthY ?? 0.3;
		},
		destroy() {
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerleave', onPointerLeave);
			node.style.transform = '';
		}
	};
}

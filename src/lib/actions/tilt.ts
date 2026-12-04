export interface TiltOptions {
	maxDeg?: number;
	perspective?: number;
}

export function tilt(node: HTMLElement, options: TiltOptions = {}) {
	if (typeof window === 'undefined') return {};

	const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (!fine || reduce) return {};

	let maxDeg = options.maxDeg ?? 8;
	let perspective = options.perspective ?? 900;

	function onPointerMove(e: PointerEvent) {
		if (maxDeg <= 0) return;
		const rect = node.getBoundingClientRect();
		const px = (e.clientX - rect.left) / rect.width;
		const py = (e.clientY - rect.top) / rect.height;
		const rx = (0.5 - py) * maxDeg * 2;
		const ry = (px - 0.5) * maxDeg * 2;
		node.style.transform = `perspective(${perspective}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
		node.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
	}

	function onPointerLeave() {
		node.style.transform = '';
		node.style.setProperty('--sheen-x', '50%');
	}

	node.addEventListener('pointermove', onPointerMove, { passive: true });
	node.addEventListener('pointerleave', onPointerLeave);

	return {
		update(next: TiltOptions = {}) {
			maxDeg = next.maxDeg ?? 8;
			perspective = next.perspective ?? 900;
			if (maxDeg <= 0) {
				node.style.transform = '';
				node.style.setProperty('--sheen-x', '50%');
			}
		},
		destroy() {
			node.removeEventListener('pointermove', onPointerMove);
			node.removeEventListener('pointerleave', onPointerLeave);
			node.style.transform = '';
		}
	};
}

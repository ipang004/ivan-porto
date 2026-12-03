export interface RevealOptions {
	delay?: number;
	y?: number;
}

let sharedObserver: IntersectionObserver | null = null;
const callbacks = new WeakMap<Element, () => void>();

function getObserver(): IntersectionObserver {
	if (!sharedObserver) {
		sharedObserver = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						callbacks.get(entry.target)?.();
						callbacks.delete(entry.target);
						sharedObserver?.unobserve(entry.target);
					}
				}
			},
			{ threshold: 0.1 }
		);
	}
	return sharedObserver;
}

/**
 * Lightweight, zero-dependency scroll reveal action sharing a single IntersectionObserver.
 * Only animates GPU-composited `opacity` and `transform`, and respects `prefers-reduced-motion`.
 */
export function reveal(node: HTMLElement, options: RevealOptions = {}) {
	const { delay = 0, y = 14 } = options;

	if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return {};
	}

	node.style.opacity = '0';
	node.style.transform = `translate3d(0, ${y}px, 0)`;
	node.style.transition = `opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`;

	callbacks.set(node, () => {
		node.style.opacity = '1';
		node.style.transform = 'translate3d(0, 0, 0)';
	});

	getObserver().observe(node);

	return {
		destroy() {
			callbacks.delete(node);
			sharedObserver?.unobserve(node);
		}
	};
}

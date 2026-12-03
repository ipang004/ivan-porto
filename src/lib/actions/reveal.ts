export interface RevealOptions {
	delay?: number;
	y?: number;
	mode?: 'fade' | 'mask';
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

export function reveal(node: HTMLElement, options: RevealOptions = {}) {
	const { delay = 0, y = 20, mode = 'fade' } = options;

	if (
		typeof window === 'undefined' ||
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	) {
		return {};
	}

	if (mode === 'mask') {
		node.classList.add('ag-mask-hidden');
		node.style.transitionDelay = `${delay}ms`;
		callbacks.set(node, () => {
			node.classList.remove('ag-mask-hidden');
			node.classList.add('ag-mask-visible');
		});
	} else {
		node.style.opacity = '0';
		node.style.transform = `translate3d(0, ${y}px, 0)`;
		node.style.transition = `opacity 0.75s cubic-bezier(0.2, 0.8, 0.2, 1) ${delay}ms, transform 0.75s cubic-bezier(0.2, 0.8, 0.2, 1) ${delay}ms`;

		callbacks.set(node, () => {
			node.style.opacity = '1';
			node.style.transform = 'translate3d(0, 0, 0)';
		});
	}

	getObserver().observe(node);

	return {
		destroy() {
			callbacks.delete(node);
			sharedObserver?.unobserve(node);
		}
	};
}

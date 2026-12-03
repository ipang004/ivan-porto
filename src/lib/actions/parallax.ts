export interface ParallaxOptions {
	speed?: number;
}

export function parallax(node: HTMLElement, options: ParallaxOptions = {}) {
	if (typeof window === 'undefined') return {};

	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduce) return {};

	let speed = options.speed ?? 24;
	let rafId = 0;
	let visible = false;

	const observer = new IntersectionObserver(
		(entries) => {
			visible = entries[0]?.isIntersecting ?? false;
			if (visible) schedule();
		},
		{ rootMargin: '100px 0px' }
	);
	observer.observe(node);

	function update() {
		rafId = 0;
		if (!visible) return;
		const rect = node.getBoundingClientRect();
		const vh = window.innerHeight || 1;
		const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
		node.style.transform = `translate3d(0, ${(progress * speed).toFixed(1)}px, 0)`;
	}

	function schedule() {
		if (!rafId && visible) {
			rafId = requestAnimationFrame(update);
		}
	}

	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule, { passive: true });

	return {
		update(next: ParallaxOptions = {}) {
			speed = next.speed ?? 24;
		},
		destroy() {
			observer.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (rafId) cancelAnimationFrame(rafId);
			node.style.transform = '';
		}
	};
}

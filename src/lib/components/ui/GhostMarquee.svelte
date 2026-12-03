<script lang="ts">
	import { onMount } from 'svelte';

	let {
		text,
		direction = 1,
		speed = 0.55,
		inverted = false,
		size = 'hero',
		class: className = ''
	}: {
		text: string;
		direction?: 1 | -1;
		speed?: number;
		inverted?: boolean;
		size?: 'hero' | 'section';
		class?: string;
	} = $props();

	let trackEl = $state<HTMLDivElement | null>(null);

	onMount(() => {
		if (!trackEl) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce) return;

		let sy = window.scrollY;
		let sv = 0;
		let gx = 0;
		let inView = true;
		let hidden = false;
		let rafId = 0;

		function clamp(v: number, min: number, max: number): number {
			return Math.max(min, Math.min(max, v));
		}

		const observer = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
			},
			{ rootMargin: '120px 0px' }
		);
		observer.observe(trackEl);

		function onScroll() {
			const next = window.scrollY;
			sv = next - sy;
			sy = next;
		}

		function onVisibilityChange() {
			hidden = document.hidden;
		}

		function frame() {
			if (inView && !hidden && trackEl) {
				const half = trackEl.scrollWidth / 2 || 1;
				const delta = speed + Math.abs(sv) * 0.5;
				gx -= delta * direction;
				sv *= 0.9;
				if (direction === 1 && gx <= -half) gx += half;
				if (direction === -1 && gx >= 0) gx -= half;
				const skew = clamp(-sv * 0.35 * direction, -14, 14);
				trackEl.style.transform = `translate3d(${gx}px, 0, 0) skewX(${skew}deg)`;
			}
			rafId = requestAnimationFrame(frame);
		}

		window.addEventListener('scroll', onScroll, { passive: true });
		document.addEventListener('visibilitychange', onVisibilityChange);
		rafId = requestAnimationFrame(frame);

		return () => {
			cancelAnimationFrame(rafId);
			observer.disconnect();
			window.removeEventListener('scroll', onScroll);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	});
</script>

<div class="ghost-wrap {className}" aria-hidden="true">
	<div
		bind:this={trackEl}
		class="ghost-track"
		class:ghost-hero={size === 'hero'}
		class:ghost-section={size === 'section'}
		class:ghost-inverted={inverted}
	>
		<span>{text}</span>
		<span>{text}</span>
	</div>
</div>

<style>
	.ghost-wrap {
		overflow: hidden;
		pointer-events: none;
		user-select: none;
		width: 100%;
	}
	.ghost-track {
		display: inline-flex;
		white-space: nowrap;
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.04em;
		color: transparent;
		-webkit-text-stroke: 1.5px rgba(17, 17, 20, 0.11);
		will-change: transform;
	}
	.ghost-hero {
		font-size: clamp(160px, 22vw, 340px);
	}
	.ghost-section {
		font-size: clamp(72px, 11vw, 150px);
	}
	.ghost-inverted {
		-webkit-text-stroke: 1.5px rgba(239, 236, 228, 0.12);
	}
</style>

<script lang="ts">
	import { onMount } from 'svelte';

	let {
		lines,
		play = true,
		animateEntrance = false,
		as = 'h1',
		class: className = ''
	}: {
		lines: string[];
		play?: boolean;
		animateEntrance?: boolean;
		as?: 'h1' | 'h2' | 'div';
		class?: string;
	} = $props();

	let rootEl = $state<HTMLElement | null>(null);

	const fullText = $derived(lines.join(' '));

	const indexedLines = $derived.by(() => {
		let idx = 0;
		return lines.map((word) =>
			[...word].map((ch) => ({
				ch,
				index: idx++
			}))
		);
	});

	onMount(() => {
		if (!rootEl) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		if (reduce || !fine) return;

		const chars = Array.from(rootEl.querySelectorAll<HTMLSpanElement>('.prox-ch'));
		const weights = chars.map(() => 520);
		let ptrX = -999;
		let ptrY = -999;
		let ptrIn = false;
		let inView = true;
		let hidden = false;
		let rafId = 0;

		function lerp(a: number, b: number, t: number): number {
			return a + (b - a) * t;
		}

		function clamp(v: number, min: number, max: number): number {
			return Math.max(min, Math.min(max, v));
		}

		const observer = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
			},
			{ rootMargin: '120px 0px' }
		);
		observer.observe(rootEl);

		function onPointerMove(e: PointerEvent) {
			ptrX = e.clientX;
			ptrY = e.clientY;
			ptrIn = true;
		}

		function onPointerLeave() {
			ptrIn = false;
		}

		function onVisibilityChange() {
			hidden = document.hidden;
		}

		function tick() {
			if (inView && !hidden) {
				for (let i = 0; i < chars.length; i++) {
					const el = chars[i];
					let target = 520;
					if (ptrIn) {
						const r = el.getBoundingClientRect();
						const d = Math.hypot(
							ptrX - (r.left + r.width / 2),
							(ptrY - (r.top + r.height / 2)) * 0.75
						);
						target = 340 + 560 * clamp(1 - d / 300, 0, 1) ** 1.4;
					}
					weights[i] = lerp(weights[i], target, 0.14);
					el.style.fontWeight = String(Math.round(weights[i]));
				}
			}
			rafId = requestAnimationFrame(tick);
		}

		window.addEventListener('pointermove', onPointerMove, { passive: true });
		document.addEventListener('pointerleave', onPointerLeave);
		document.addEventListener('visibilitychange', onVisibilityChange);
		rafId = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(rafId);
			observer.disconnect();
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerleave', onPointerLeave);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	});
</script>

<svelte:element
	this={as}
	bind:this={rootEl}
	class="prox-root {className}"
	class:prox-animate={animateEntrance}
	class:prox-play={play}
	aria-label={fullText}
>
	{#each indexedLines as word, wi (wi)}
		<span class="prox-word" aria-hidden="true">
			{#each word as item (item.index)}
				<span class="prox-ch" style="--i:{item.index}">{item.ch === ' ' ? '\u00A0' : item.ch}</span>
			{/each}
		</span>
	{/each}
</svelte:element>

<style>
	.prox-root {
		font-size: clamp(84px, 14.2vw, 230px);
		line-height: 0.84;
		letter-spacing: -0.05em;
		font-weight: 560;
		text-transform: none;
		margin: 0;
	}
	.prox-word {
		display: block;
		overflow: hidden;
		padding: 0.06em 0.04em 0.1em 0;
		margin-bottom: -0.1em;
		white-space: nowrap;
	}
	.prox-ch {
		display: inline-block;
	}
	.prox-animate:not(.prox-play) .prox-ch {
		transform: translateY(112%);
	}
	.prox-animate.prox-play .prox-ch {
		animation: proxChIn 1s cubic-bezier(0.2, 0.9, 0.2, 1) both;
		animation-delay: calc(var(--i) * 55ms + 150ms);
	}
	@keyframes proxChIn {
		from {
			transform: translateY(112%) rotate(6deg);
		}
		to {
			transform: none;
		}
	}
</style>

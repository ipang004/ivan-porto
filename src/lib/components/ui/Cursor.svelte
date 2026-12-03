<script lang="ts">
	import { onMount } from 'svelte';

	type CursorState = '' | 'drag' | 'link' | 'view';

	let enabled = $state(false);
	let visible = $state(false);
	let cursorState = $state<CursorState>('');
	let dotEl = $state<HTMLDivElement | null>(null);
	let ringEl = $state<HTMLDivElement | null>(null);

	const label = $derived(cursorState === 'view' ? 'VIEW' : 'DRAG');

	onMount(() => {
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		if (!fine) return;

		enabled = true;
		document.body.classList.add('has-cursor');

		let cx = -100;
		let cy = -100;
		let rx = -100;
		let ry = -100;
		let rafId = 0;
		let hidden = false;

		function lerp(a: number, b: number, t: number): number {
			return a + (b - a) * t;
		}

		function resolveState(target: EventTarget | null): CursorState {
			if (!(target instanceof Element)) return '';
			const explicit = target.closest('[data-cursor]');
			if (explicit) {
				const val = explicit.getAttribute('data-cursor');
				if (val === 'drag' || val === 'link' || val === 'view') return val;
				return '';
			}
			const interactive = target.closest('a, button, [role="button"], input, textarea');
			return interactive ? 'link' : '';
		}

		function onPointerMove(e: PointerEvent) {
			cx = e.clientX;
			cy = e.clientY;
			if (!visible) {
				rx = cx;
				ry = cy;
				visible = true;
			}
			cursorState = resolveState(e.target);
		}

		function onPointerLeave() {
			visible = false;
			cursorState = '';
		}

		function onVisibilityChange() {
			hidden = document.hidden;
		}

		function loop() {
			if (!hidden && dotEl && ringEl) {
				rx = lerp(rx, cx, 0.2);
				ry = lerp(ry, cy, 0.2);
				dotEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
				ringEl.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
			}
			rafId = requestAnimationFrame(loop);
		}

		window.addEventListener('pointermove', onPointerMove, { passive: true });
		document.addEventListener('pointerleave', onPointerLeave);
		document.addEventListener('visibilitychange', onVisibilityChange);
		rafId = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerleave', onPointerLeave);
			document.removeEventListener('visibilitychange', onVisibilityChange);
			document.body.classList.remove('has-cursor');
		};
	});
</script>

{#if enabled}
	<div
		class="cur"
		class:cur-visible={visible}
		data-s={cursorState}
		aria-hidden="true"
	>
		<div class="cur-ring" bind:this={ringEl}>
			<span>{label}</span>
		</div>
		<div class="cur-dot" bind:this={dotEl}></div>
	</div>
{/if}

<style>
	.cur {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 300;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.2s ease;
	}
	.cur.cur-visible {
		opacity: 1;
	}
	.cur-dot {
		position: fixed;
		left: 0;
		top: 0;
		width: 7px;
		height: 7px;
		margin: -3.5px 0 0 -3.5px;
		border-radius: 50%;
		background: #ffffff;
		mix-blend-mode: difference;
		will-change: transform;
	}
	.cur-ring {
		position: fixed;
		left: 0;
		top: 0;
		width: 38px;
		height: 38px;
		margin: -19px 0 0 -19px;
		border-radius: 50%;
		border: 1.5px solid var(--ink);
		display: grid;
		place-items: center;
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 11px;
		letter-spacing: 0.1em;
		color: #ffffff;
		will-change: transform;
		transition:
			width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			height 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			margin 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			background-color 0.25s ease,
			border-color 0.25s ease;
	}
	.cur-ring span {
		opacity: 0;
		transition: opacity 0.2s ease;
	}
	.cur[data-s='drag'] .cur-ring,
	.cur[data-s='view'] .cur-ring {
		width: 84px;
		height: 84px;
		margin: -42px 0 0 -42px;
		background: var(--ink);
		border-color: var(--ink);
	}
	.cur[data-s='drag'] .cur-ring span,
	.cur[data-s='view'] .cur-ring span {
		opacity: 1;
	}
	.cur[data-s='link'] .cur-ring {
		width: 62px;
		height: 62px;
		margin: -31px 0 0 -31px;
		background: rgba(215, 255, 63, 0.55);
		border-color: transparent;
	}
</style>

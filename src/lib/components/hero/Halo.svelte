<script lang="ts">
	import { onMount } from 'svelte';
	import type { Profile } from '$lib/types/portfolio';

	let {
		profile,
		anchorX,
		anchorY,
		play = false
	}: {
		profile: Profile;
		anchorX: number;
		anchorY: number;
		play?: boolean;
	} = $props();

	let haloEl = $state<HTMLDivElement | null>(null);

	const city = $derived(profile.location.split(',')[0]?.trim() || profile.location);
	const ringText = $derived(`${profile.role} • ${city} • ${profile.focus} • `);

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		if (reduce || !fine) return;

		let tnx = 0;
		let tny = 0;
		let nx = 0;
		let ny = 0;
		let hidden = false;
		let rafId = 0;

		function onPointerMove(e: PointerEvent) {
			const w = window.innerWidth || 1;
			const h = window.innerHeight || 1;
			tnx = (e.clientX / w - 0.5) * 2;
			tny = (e.clientY / h - 0.5) * 2;
		}

		function onPointerLeave() {
			tnx = 0;
			tny = 0;
		}

		function onVisibilityChange() {
			hidden = document.hidden;
		}

		function tick() {
			if (!hidden && haloEl) {
				nx += (tnx - nx) * 0.06;
				ny += (tny - ny) * 0.06;
				haloEl.style.transform = `translate3d(${-nx * 16}px, ${-ny * 12}px, 0)`;
			}
			rafId = requestAnimationFrame(tick);
		}

		window.addEventListener('pointermove', onPointerMove, { passive: true });
		document.addEventListener('pointerleave', onPointerLeave);
		document.addEventListener('visibilitychange', onVisibilityChange);
		rafId = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerleave', onPointerLeave);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	});
</script>

<div
	bind:this={haloEl}
	class="halo"
	class:play
	style:left="{anchorX}px"
	style:top="{anchorY}px"
	aria-hidden="true"
>
	<div class="disc"></div>
	<svg viewBox="0 0 200 200">
		<defs>
			<path
				id="ag-halo-circ"
				d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0"
			/>
		</defs>
		<text>
			<textPath href="#ag-halo-circ" textLength="546" lengthAdjust="spacing">
				{ringText}
			</textPath>
		</text>
	</svg>
</div>

<style>
	.halo {
		position: absolute;
		z-index: 1;
		width: 0;
		height: 0;
		pointer-events: none;
		will-change: transform;
	}
	.disc {
		position: absolute;
		left: -210px;
		top: -210px;
		width: 420px;
		height: 420px;
		border-radius: 50%;
		background: var(--accent);
		transform: scale(0);
		transition: transform 1.1s cubic-bezier(0.2, 0.9, 0.2, 1) 0.35s;
	}
	.halo.play .disc {
		transform: scale(1);
	}
	.disc::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background-image: radial-gradient(rgba(255, 255, 255, 0.28) 1.4px, transparent 1.6px);
		background-size: 14px 14px;
		-webkit-mask-image: linear-gradient(135deg, transparent 35%, #000);
		mask-image: linear-gradient(135deg, transparent 35%, #000);
	}
	svg {
		position: absolute;
		left: -290px;
		top: -290px;
		width: 580px;
		height: 580px;
		animation: ag-spin 28s linear infinite;
		opacity: 0;
		transition: opacity 1s ease 1s;
	}
	.halo.play svg {
		opacity: 1;
	}
	text {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 10.5px;
		fill: #222226;
		text-transform: uppercase;
	}
	@media (max-width: 900px) {
		.disc {
			left: -150px;
			top: -150px;
			width: 300px;
			height: 300px;
		}
		svg {
			left: -200px;
			top: -200px;
			width: 400px;
			height: 400px;
		}
	}
</style>

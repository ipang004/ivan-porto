<script lang="ts">
	import { onMount } from 'svelte';
	import { createRope, type Rope } from '$lib/physics/rope';
	import type { Profile, TechItem } from '$lib/types/portfolio';

	let {
		profile,
		topTechs,
		heroEl,
		play = false,
		onMetrics
	}: {
		profile: Profile;
		topTechs: TechItem[];
		heroEl: HTMLElement | null;
		play?: boolean;
		onMetrics?: (metrics: { anchorX: number; ropeLen: number; isSmall: boolean }) => void;
	} = $props();

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let cardWrapEl = $state<HTMLDivElement | null>(null);
	let cardBtnEl = $state<HTMLButtonElement | null>(null);
	let flipped = $state(false);
	let cardVisible = $state(false);
	let photoFailed = $state(false);

	const clearanceItems = $derived.by(() => {
		const picked = topTechs
			.filter((t) => ['svelte', 'ts', 'tailwind'].includes(t.slug))
			.map((t) => (t.slug === 'svelte' ? 'SvelteKit' : t.name));
		const list = picked.length > 0 ? picked : topTechs.slice(0, 3).map((t) => t.name);
		return [...list, profile.focus];
	});

	let rope: Rope | null = null;
	let width = 0;
	let height = 0;
	let anchorX = 0;
	let ropeLen = 240;
	let isSmall = false;
	let reduceMotion = false;
	let hasStarted = false;

	function clamp(v: number, min: number, max: number): number {
		return Math.max(min, Math.min(max, v));
	}

	function triggerStart() {
		if (!rope || !width || !height) return;
		flipped = false;
		cardVisible = true;
		if (reduceMotion) {
			rope.setStaticHanging(anchorX, 0, ropeLen);
		} else {
			rope.startDrop(anchorX, 0, ropeLen, performance.now());
		}
		hasStarted = true;
	}

	$effect(() => {
		if (play && !hasStarted && rope) {
			triggerStart();
		}
	});

	onMount(() => {
		const container = heroEl ?? canvasEl?.parentElement ?? null;
		if (!canvasEl || !container) return;
		const ctx = canvasEl.getContext('2d');
		if (!ctx) return;

		reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		const dpr = Math.min(2, window.devicePixelRatio || 1);

		rope = createRope({
			count: 11,
			damping: 0.996,
			gravity: 0.6,
			weights: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 9],
			iterations: 14,
			dropOffset: 480,
			dropDurationMs: 950,
			arrivalKick: 7,
			dragLerp: 0.45,
			dragClampRatio: 0.97
		});

		let ang = 0;
		let av = 0;
		let moved = 0;
		let downTime = 0;
		let grabX = 0;
		let grabY = 0;
		let lastPointer: { x: number; y: number } | null = null;
		let inView = true;
		let hidden = false;
		let rafId = 0;

		function getHeroPoint(e: PointerEvent) {
			const rect = container!.getBoundingClientRect();
			return { x: e.clientX - rect.left, y: e.clientY - rect.top };
		}

		function resize() {
			if (!container || !canvasEl || !ctx || !rope) return;
			const rect = container.getBoundingClientRect();
			width = rect.width;
			height = rect.height;
			canvasEl.width = Math.round(width * dpr);
			canvasEl.height = Math.round(height * dpr);
			canvasEl.style.width = `${width}px`;
			canvasEl.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			isSmall = width < 900;
			anchorX = width * (isSmall ? 0.78 : 0.73);
			ropeLen = clamp(height * 0.34, 170, 300);

			rope.setPin(anchorX, 0);
			rope.setSegmentLength(ropeLen / 10);

			if (cardBtnEl) {
				cardBtnEl.style.setProperty('--s', isSmall ? '0.6' : '1');
			}
			onMetrics?.({ anchorX, ropeLen, isSmall });

			if (play && !hasStarted) {
				triggerStart();
			} else if (reduceMotion && hasStarted) {
				rope.setStaticHanging(anchorX, 0, ropeLen);
			}
		}

		function drawRope() {
			if (!ctx || !rope) return;
			ctx.clearRect(0, 0, width, height);
			if (!rope.active) return;

			const pts = rope.points;
			const n = pts.length;
			const tracePath = () => {
				ctx.beginPath();
				ctx.moveTo(pts[0].x, pts[0].y);
				for (let i = 1; i < n - 1; i++) {
					const mx = (pts[i].x + pts[i + 1].x) / 2;
					const my = (pts[i].y + pts[i + 1].y) / 2;
					ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
				}
				ctx.lineTo(pts[n - 1].x, pts[n - 1].y);
			};

			ctx.lineCap = 'butt';
			ctx.lineJoin = 'round';
			ctx.save();
			ctx.shadowColor = 'rgba(10, 5, 60, 0.35)';
			ctx.shadowBlur = 14;
			ctx.shadowOffsetY = 10;
			tracePath();
			ctx.strokeStyle = '#14141c';
			ctx.lineWidth = 15;
			ctx.stroke();
			ctx.restore();

			tracePath();
			ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
			ctx.lineWidth = 1.5;
			ctx.stroke();
		}

		function updateCard() {
			if (!rope || !rope.active || !cardWrapEl || !cardBtnEl) return;
			const end = rope.points[rope.points.length - 1];
			const target = rope.getEndAngleDeg();
			av += (target - ang) * 0.12 - av * 0.17;
			ang += av;
			cardWrapEl.style.transform = `translate3d(${end.x}px, ${end.y}px, 0) rotate(${ang}deg)`;
			cardBtnEl.style.setProperty('--sx', `${(50 + ang * 2.2).toFixed(1)}%`);
		}

		function onPointerDown(e: PointerEvent) {
			if (!rope || !cardBtnEl) return;
			// On touch, allow tap-to-flip without blocking scroll
			if (e.pointerType === 'touch') {
				downTime = performance.now();
				moved = 0;
				return;
			}
			e.preventDefault();
			moved = 0;
			downTime = performance.now();
			const p = getHeroPoint(e);
			const end = rope.points[rope.points.length - 1];
			grabX = p.x - end.x;
			grabY = p.y - end.y;
			rope.startDrag({ x: end.x, y: end.y });
			cardBtnEl.setPointerCapture(e.pointerId);
		}

		function onCardPointerMove(e: PointerEvent) {
			if (!rope || !rope.dragging) return;
			const p = getHeroPoint(e);
			moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
			rope.drag({ x: p.x - grabX, y: p.y - grabY });
		}

		function onCardPointerUp(e: PointerEvent) {
			if (!rope) return;
			if (e.pointerType === 'touch') {
				if (performance.now() - downTime < 400) {
					flipped = !flipped;
				}
				return;
			}
			if (!rope.dragging) return;
			rope.endDrag();
			if (moved < 8 && performance.now() - downTime < 400) {
				flipped = !flipped;
			}
		}

		function onWindowPointerMove(e: PointerEvent) {
			if (!fine || !rope || !rope.active || rope.dragging || !inView) return;
			const p = getHeroPoint(e);
			if (lastPointer) {
				const vx = p.x - lastPointer.x;
				const vy = p.y - lastPointer.y;
				rope.poke(p.x, p.y, vx, vy, 46);
				if (e.target instanceof Element && e.target.closest('#cardBody')) {
					rope.nudgeEnd(vx);
				}
			}
			lastPointer = p;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
			},
			{ rootMargin: '120px 0px' }
		);
		observer.observe(container);

		const resizeObserver = new ResizeObserver(() => resize());
		resizeObserver.observe(container);

		function onVisibilityChange() {
			hidden = document.hidden;
		}

		cardBtnEl?.addEventListener('pointerdown', onPointerDown);
		cardBtnEl?.addEventListener('pointermove', onCardPointerMove);
		cardBtnEl?.addEventListener('pointerup', onCardPointerUp);
		cardBtnEl?.addEventListener('pointercancel', onCardPointerUp);
		window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
		document.addEventListener('visibilitychange', onVisibilityChange);

		resize();

		let last = performance.now();
		let acc = 0;

		function frame(now: number) {
			if (inView && !hidden && rope) {
				const dt = Math.min(50, now - last);
				last = now;
				acc += dt;
				let steps = 0;
				while (acc >= 16.667 && steps < 3) {
					rope.step(now);
					acc -= 16.667;
					steps++;
				}
				if (steps === 3) acc = 0;

				drawRope();
				if (rope.active) updateCard();
			} else {
				last = now;
			}
			rafId = requestAnimationFrame(frame);
		}

		rafId = requestAnimationFrame(frame);

		return () => {
			cancelAnimationFrame(rafId);
			observer.disconnect();
			resizeObserver.disconnect();
			cardBtnEl?.removeEventListener('pointerdown', onPointerDown);
			cardBtnEl?.removeEventListener('pointermove', onCardPointerMove);
			cardBtnEl?.removeEventListener('pointerup', onCardPointerUp);
			cardBtnEl?.removeEventListener('pointercancel', onCardPointerUp);
			window.removeEventListener('pointermove', onWindowPointerMove);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	});

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			flipped = !flipped;
		}
	}
</script>

<canvas bind:this={canvasEl} class="rope-canvas" aria-hidden="true"></canvas>

<div bind:this={cardWrapEl} class="card-anchor" class:visible={cardVisible}>
	<svg class="clip" viewBox="0 0 24 54" aria-hidden="true">
		<rect x="6" y="0" width="12" height="16" rx="3" fill="#8f96a5" />
		<circle cx="12" cy="27" r="8.5" fill="none" stroke="#cfd4de" stroke-width="3.2" />
		<rect x="8" y="33" width="8" height="21" rx="3" fill="#a9afbc" />
	</svg>

	<button
		type="button"
		id="cardBody"
		bind:this={cardBtnEl}
		class="card-body"
		class:flipped
		aria-pressed={flipped}
		aria-label="{profile.name} access badge. {flipped ? 'Showing back clearance details.' : 'Showing front ID.'} Activate to flip."
		data-cursor="drag"
		onkeydown={handleKeydown}
	>
		<span class="tab" aria-hidden="true"></span>
		<span class="flipper">
			<span class="face front">
				<span class="panel">
					<span class="photo">
						{#if !photoFailed}
							<img
								src="/photos/ivan-portrait.jpg"
								alt="{profile.name} portrait"
								width="200"
								height="200"
								decoding="async"
								onerror={() => (photoFailed = true)}
							/>
						{:else}
							<span class="photo-fallback">{profile.name.slice(0, 2).toUpperCase()}</span>
						{/if}
					</span>
					<span class="pname">{profile.name}</span>
					<span class="psub">{profile.role}</span>
					<span class="barcode barcode-strip" aria-hidden="true"></span>
				</span>
				<span class="sheen" aria-hidden="true"></span>
			</span>

			<span class="face back">
				<span class="back-eyebrow">CLEARANCE</span>
				<span class="back-headline">Production access. All areas.</span>
				<ul class="back-list">
					{#each clearanceItems as item (item)}
						<li>&gt; {item}</li>
					{/each}
				</ul>
				<span class="barcode-back barcode-strip-lime" aria-hidden="true"></span>
				<span class="back-foot">CLICK TO FLIP BACK</span>
			</span>
		</span>
	</button>
</div>

<style>
	.rope-canvas {
		position: absolute;
		inset: 0;
		z-index: 3;
		pointer-events: none;
	}
	.card-anchor {
		position: absolute;
		left: 0;
		top: 0;
		width: 0;
		height: 0;
		z-index: 4;
		transform-origin: 0 0;
		opacity: 0;
		will-change: transform;
		transition: opacity 0.25s ease;
	}
	.card-anchor.visible {
		opacity: 1;
	}
	.clip {
		position: absolute;
		left: -12px;
		top: -2px;
		width: 24px;
		height: 54px;
		z-index: 3;
		pointer-events: none;
	}
	.card-body {
		position: absolute;
		left: -118px;
		top: 34px;
		width: 236px;
		height: 336px;
		padding: 0;
		border: 0;
		background: transparent;
		text-align: left;
		perspective: 1000px;
		transform: scale(var(--s, 1));
		transform-origin: 50% 0;
		cursor: grab;
		border-radius: 20px;
	}
	.card-body:active {
		cursor: grabbing;
	}
	.tab {
		position: absolute;
		left: 50%;
		top: -18px;
		width: 76px;
		height: 30px;
		margin-left: -38px;
		background: #141418;
		border-radius: 10px 10px 0 0;
		z-index: 2;
	}
	.tab::after {
		content: '';
		position: absolute;
		left: 14px;
		right: 14px;
		top: 8px;
		height: 8px;
		border-radius: 5px;
		background: #e8e8ec;
	}
	.flipper {
		position: absolute;
		inset: 0;
		display: block;
		transform-style: preserve-3d;
		transition: transform 0.85s cubic-bezier(0.3, 1.35, 0.4, 1);
	}
	.flipped .flipper {
		transform: rotateY(180deg);
	}
	.face {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		background: #141418;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		box-shadow: 0 40px 60px -28px rgba(10, 5, 60, 0.55);
	}
	.front {
		padding: 12px;
		display: block;
	}
	.panel {
		position: relative;
		height: 100%;
		background: #e9e9ed;
		border-radius: 10px;
		padding: 12px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.photo {
		width: 100%;
		height: 200px;
		border-radius: 8px;
		overflow: hidden;
		flex: none;
		background: #d8d6df;
		display: block;
	}
	.photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
		user-select: none;
		pointer-events: none;
	}
	.photo-fallback {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		font-weight: 700;
		font-size: 40px;
		color: var(--ink);
	}
	.pname {
		margin-top: 12px;
		font-weight: 700;
		font-size: 16px;
		letter-spacing: -0.01em;
		color: var(--ink);
	}
	.psub {
		margin-top: 2px;
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 9px;
		color: #666670;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.barcode {
		margin-top: auto;
		width: 100%;
		height: 20px;
		border-radius: 2px;
	}
	.sheen {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		pointer-events: none;
		mix-blend-mode: soft-light;
		background: linear-gradient(
			115deg,
			transparent 28%,
			rgba(255, 255, 255, 0.9) 46%,
			rgba(160, 140, 255, 0.55) 52%,
			transparent 68%
		);
		background-size: 260% 100%;
		background-position: var(--sx, 50%) 0;
	}
	.back {
		transform: rotateY(180deg);
		padding: 26px 22px;
		color: var(--lime);
		font-family: var(--font-mono);
		display: flex;
		flex-direction: column;
	}
	.back-eyebrow {
		font-size: 10px;
		letter-spacing: 0.2em;
		color: #888894;
		font-weight: 500;
	}
	.back-headline {
		margin-top: 6px;
		font-size: 18px;
		line-height: 1.3;
		font-weight: 500;
		color: #ffffff;
		font-family: var(--font-sans);
		letter-spacing: -0.01em;
	}
	.back-list {
		list-style: none;
		margin: 22px 0 0;
		font-size: 11px;
		line-height: 2;
		color: #b9d62f;
		padding: 0;
	}
	.barcode-back {
		margin-top: auto;
		width: 100%;
		height: 34px;
		border-radius: 2px;
	}
	.back-foot {
		margin-top: 10px;
		font-size: 9px;
		color: #888894;
		letter-spacing: 0.1em;
	}
</style>

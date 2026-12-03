<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import GhostMarquee from '$lib/components/ui/GhostMarquee.svelte';
	import { createStickerWorld, type StickerWorld } from '$lib/physics/stickers';
	import { getTechColor } from '$lib/ui/techColors';
	import type { TechItem } from '$lib/types/portfolio';

	let {
		coreStack,
		toolingStack
	}: {
		coreStack: TechItem[];
		toolingStack: TechItem[];
	} = $props();

	interface StackSticker {
		id: string;
		name: string;
		group: 'core' | 'tooling';
		bg: string;
		fg: string;
	}

	const allStickers = $derived<StackSticker[]>([
		...coreStack.map((item) => {
			const c = getTechColor(item.name);
			return { id: `core-${item.slug}`, name: item.name, group: 'core' as const, bg: c.bg, fg: c.fg };
		}),
		...toolingStack.map((item) => {
			const c = getTechColor(item.name);
			return {
				id: `tool-${item.slug}`,
				name: item.name,
				group: 'tooling' as const,
				bg: c.bg,
				fg: c.fg
			};
		})
	]);

	const marqueeRow1 = $derived(
		coreStack.map((t) => t.name.toUpperCase()).join(' — ') + ' — '
	);
	const marqueeRow2 = $derived(
		toolingStack.map((t) => t.name.toUpperCase()).join(' — ') + ' — '
	);

	let trayEl = $state<HTMLDivElement | null>(null);
	let stickerEls = $state<(HTMLDivElement | null)[]>([]);
	let usePhysics = $state(false);
	let world: StickerWorld | null = null;
	let timers: ReturnType<typeof setTimeout>[] = [];
	let hasDropped = false;

	function clearTimers() {
		for (const t of timers) clearTimeout(t);
		timers = [];
	}

	function dropStickers() {
		if (!world || !trayEl) return;
		clearTimers();
		world.clearBodies();
		const rect = trayEl.getBoundingClientRect();
		const w = rect.width;

		allStickers.forEach((item, i) => {
			const el = stickerEls[i];
			if (!el) return;
			el.style.opacity = '0';
			timers.push(
				setTimeout(() => {
					if (!world || !el) return;
					const sw = el.offsetWidth || 130;
					const sh = el.offsetHeight || 48;
					const x = Math.max(sw / 2 + 24, Math.min(w - sw / 2 - 24, w * (0.12 + Math.random() * 0.76)));
					world.spawnBody({
						id: item.id,
						x,
						y: -60 - (i % 5) * 32,
						width: sw,
						height: sh,
						restitution: 0.4,
						friction: 0.35,
						frictionAir: 0.012,
						density: 0.0022
					});
					el.style.opacity = '1';
				}, i * 65)
			);
		});
		hasDropped = true;
	}

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		const wide = window.innerWidth >= 900;

		if (reduce || !fine || !wide) {
			usePhysics = false;
			return;
		}

		usePhysics = true;
		let destroyed = false;
		let inView = false;
		let hidden = false;
		let rafId = 0;

		const observer = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
				if (inView && world && !hasDropped) {
					dropStickers();
				}
			},
			{ threshold: 0.2 }
		);

		const resizeObserver = new ResizeObserver(() => {
			if (!world || !trayEl) return;
			const r = trayEl.getBoundingClientRect();
			world.setBounds(r.width, r.height, 14);
		});

		function onVisibilityChange() {
			hidden = document.hidden;
		}
		document.addEventListener('visibilitychange', onVisibilityChange);

		// Wait one frame for bind:this trayEl to be mounted under {#if usePhysics}
		requestAnimationFrame(() => {
			if (destroyed || !trayEl) return;
			observer.observe(trayEl);
			resizeObserver.observe(trayEl);

			createStickerWorld({
				gravityY: 1.1,
				positionIterations: 8,
				velocityIterations: 6
			}).then((created) => {
				if (destroyed || !trayEl) {
					created.destroy();
					return;
				}
				world = created;
				const r = trayEl.getBoundingClientRect();
				world.setBounds(r.width, r.height, 14);
				world.enableMouse(trayEl, 0.22);

				if (inView && !hasDropped) {
					dropStickers();
				}

				let last = performance.now();
				let acc = 0;

				function frame(now: number) {
					if (destroyed) return;
					if (inView && !hidden && world) {
						const dt = Math.min(50, now - last);
						last = now;
						acc += dt;
						let steps = 0;
						while (acc >= 16.667 && steps < 3) {
							world.update(16.667);
							acc -= 16.667;
							steps++;
						}
						if (steps === 3) acc = 0;

						for (let i = 0; i < allStickers.length; i++) {
							const el = stickerEls[i];
							if (!el) continue;
							const tr = world.getTransform(allStickers[i].id);
							if (!tr) continue;
							el.style.transform = `translate3d(${tr.x}px, ${tr.y}px, 0) rotate(${tr.angle}rad)`;
						}
					} else {
						last = now;
					}
					rafId = requestAnimationFrame(frame);
				}

				rafId = requestAnimationFrame(frame);
			});
		});

		return () => {
			destroyed = true;
			clearTimers();
			cancelAnimationFrame(rafId);
			observer.disconnect();
			resizeObserver.disconnect();
			document.removeEventListener('visibilitychange', onVisibilityChange);
			world?.destroy();
			world = null;
		};
	});
</script>

<section id="stack" class="stack-sec">
	<div class="ag-container">
		<SectionHeader
			index="02"
			label="Stack"
			title={['Daily', 'instruments.']}
			meta="{allStickers.length} TECHNOLOGIES"
		/>

		<div class="group-bar">
			<div class="group-pills">
				<span class="mono-label group-tag">01 // CORE &amp; LANGUAGES ({coreStack.length})</span>
				<span class="mono-label group-tag">02 // TOOLING &amp; WORKFLOW ({toolingStack.length})</span>
			</div>
			{#if usePhysics}
				<button type="button" class="drop-btn mono-label" onclick={dropStickers} data-cursor="link">
					&#8635; Re-drop tray
				</button>
			{/if}
		</div>

		{#if usePhysics}
			<div bind:this={trayEl} class="tray" aria-label="Interactive technology sticker tray">
				<span class="tray-hint mono-label" aria-hidden="true">DRAG &amp; TOSS STICKERS</span>
				{#each allStickers as item, i (item.id)}
					<div
						bind:this={stickerEls[i]}
						class="tray-sticker"
						style:background-color={item.bg}
						style:color={item.fg}
						data-cursor="drag"
					>
						{item.name}
					</div>
				{/each}
			</div>
		{:else}
			<div class="static-groups">
				<div class="static-group">
					<h3 class="mono-label static-heading">Core &amp; Languages</h3>
					<div class="static-wrap">
						{#each coreStack as item, i (item.slug)}
							{@const c = getTechColor(item.name)}
							<span
								class="static-sticker"
								style:background-color={c.bg}
								style:color={c.fg}
								style:--rot="{i % 2 === 0 ? -2 : 2}deg"
							>
								{item.name}
							</span>
						{/each}
					</div>
				</div>

				<div class="static-group">
					<h3 class="mono-label static-heading">Tooling &amp; Workflow</h3>
					<div class="static-wrap">
						{#each toolingStack as item, i (item.slug)}
							{@const c = getTechColor(item.name)}
							<span
								class="static-sticker"
								style:background-color={c.bg}
								style:color={c.fg}
								style:--rot="{i % 2 === 0 ? 2 : -2}deg"
							>
								{item.name}
							</span>
						{/each}
					</div>
				</div>
			</div>
		{/if}
	</div>

	<div class="marquee-rows">
		<GhostMarquee text={marqueeRow1} direction={1} size="section" />
		<GhostMarquee text={marqueeRow2} direction={-1} size="section" />
	</div>
</section>

<style>
	.stack-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper);
		border-top: 1px solid var(--line);
		overflow: hidden;
	}
	.group-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 12px;
		margin-bottom: 20px;
	}
	.group-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.group-tag {
		padding: 6px 14px;
		border-radius: 9999px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.45);
		color: var(--muted);
	}
	.drop-btn {
		padding: 8px 16px;
		border-radius: 9999px;
		border: 1px solid var(--ink);
		background: var(--ink);
		color: var(--paper);
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			color 0.25s ease;
	}
	.drop-btn:hover {
		background: var(--lime);
		color: var(--ink);
		border-color: var(--ink);
	}
	.tray {
		position: relative;
		height: 520px;
		border-radius: 20px;
		border: 1px solid var(--line);
		background: var(--paper-alt);
		overflow: hidden;
		box-shadow: inset 0 2px 16px rgba(17, 17, 20, 0.04);
	}
	.tray-hint {
		position: absolute;
		top: 20px;
		left: 24px;
		color: rgba(17, 17, 20, 0.36);
		pointer-events: none;
	}
	.tray-sticker {
		position: absolute;
		left: 0;
		top: 0;
		opacity: 0;
		padding: 12px 22px;
		border-radius: 9999px;
		border: 4px solid #ffffff;
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: 19px;
		line-height: 1.15;
		letter-spacing: -0.01em;
		white-space: nowrap;
		user-select: none;
		box-shadow: 0 10px 20px -8px rgba(0, 0, 0, 0.32);
		will-change: transform;
	}
	.static-groups {
		display: flex;
		flex-direction: column;
		gap: 28px;
		padding: 28px 24px;
		border-radius: 20px;
		border: 1px solid var(--line);
		background: var(--paper-alt);
	}
	.static-heading {
		color: var(--muted);
		margin: 0 0 14px;
	}
	.static-wrap {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.static-sticker {
		display: inline-flex;
		align-items: center;
		padding: 10px 18px;
		border-radius: 9999px;
		border: 3px solid #ffffff;
		font-weight: 700;
		font-size: 16px;
		letter-spacing: -0.01em;
		box-shadow: 0 8px 18px -8px rgba(0, 0, 0, 0.28);
		transform: rotate(var(--rot, 0deg));
		transition: transform 0.25s var(--ease-enter);
	}
	.static-sticker:hover {
		transform: rotate(0deg) scale(1.05);
	}
	.marquee-rows {
		margin-top: clamp(44px, 6vw, 72px);
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
</style>

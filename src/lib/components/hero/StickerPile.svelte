<script lang="ts">
	import { onMount } from 'svelte';
	import { createStickerWorld, type StickerWorld } from '$lib/physics/stickers';
	import { getTechColor } from '$lib/ui/techColors';
	import type { Profile, TechItem } from '$lib/types/portfolio';

	let {
		profile,
		stackRow1,
		stackRow2,
		heroEl,
		play = false
	}: {
		profile: Profile;
		stackRow1: TechItem[];
		stackRow2: TechItem[];
		heroEl: HTMLElement | null;
		play?: boolean;
	} = $props();

	interface HeroStickerItem {
		id: string;
		label: string;
		bg: string;
		fg: string;
	}

	const items = $derived.by<HeroStickerItem[]>(() => {
		const all = [...stackRow1, ...stackRow2];
		const pick = (slug: string, fallbackLabel: string) => {
			const found = all.find((t) => t.slug === slug);
			const label = slug === 'svelte' ? 'SvelteKit' : (found?.name ?? fallbackLabel);
			const c = getTechColor(label);
			return { id: slug, label, bg: c.bg, fg: c.fg };
		};

		const statusLabel =
			profile.status === 'work_in_company' ? 'At PT Yapindo' : 'Open to work';

		return [
			pick('svelte', 'SvelteKit'),
			pick('ts', 'TypeScript'),
			pick('tailwind', 'Tailwind CSS'),
			{ id: 'status', label: statusLabel, bg: '#d7ff3f', fg: '#111114' },
			pick('vite', 'Vite'),
			{ id: 'location', label: profile.location, bg: '#ffffff', fg: '#111114' }
		];
	});

	let staticMode = $state(false);
	let stickerEls = $state<(HTMLDivElement | null)[]>([]);
	let spawned = false;
	let world: StickerWorld | null = null;
	let timers: ReturnType<typeof setTimeout>[] = [];
	let containerRef: HTMLElement | null = null;

	function clearTimers() {
		for (const t of timers) clearTimeout(t);
		timers = [];
	}

	function spawnAll() {
		if (!world || !containerRef || staticMode) return;
		clearTimers();
		world.clearBodies();
		const rect = containerRef.getBoundingClientRect();
		const w = rect.width;
		const small = w < 900;

		items.forEach((item, i) => {
			const el = stickerEls[i];
			if (!el) return;
			el.style.opacity = '0';
			timers.push(
				setTimeout(() => {
					if (!world || !el) return;
					const sw = el.offsetWidth || 140;
					const sh = el.offsetHeight || 48;
					const x = w * (small ? 0.2 + Math.random() * 0.7 : 0.42 + Math.random() * 0.5);
					world.spawnBody({
						id: item.id,
						x,
						y: -90 - i * 20,
						width: sw,
						height: sh
					});
					el.style.opacity = '1';
				}, 1100 + i * 230)
			);
		});
		spawned = true;
	}

	$effect(() => {
		if (play && !spawned && world && !staticMode) {
			spawnAll();
		}
	});

	onMount(() => {
		const container = heroEl ?? stickerEls[0]?.parentElement ?? null;
		if (!container) return;
		containerRef = container;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

		if (reduce) {
			staticMode = true;
			return;
		}

		let destroyed = false;
		let inView = true;
		let hidden = false;
		let rafId = 0;

		const observer = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
			},
			{ rootMargin: '120px 0px' }
		);
		observer.observe(container);

		const resizeObserver = new ResizeObserver(() => {
			if (!world || !container) return;
			const r = container.getBoundingClientRect();
			world.setBounds(r.width, r.height, 10);
		});
		resizeObserver.observe(container);

		function onVisibilityChange() {
			hidden = document.hidden;
		}
		document.addEventListener('visibilitychange', onVisibilityChange);

		createStickerWorld({
			gravityY: 1.1,
			positionIterations: 8,
			velocityIterations: 6
		}).then((created) => {
			if (destroyed) {
				created.destroy();
				return;
			}
			world = created;
			const r = container.getBoundingClientRect();
			world.setBounds(r.width, r.height, 10);
			if (fine) {
				world.enableMouse(container, 0.22);
			}
			if (play && !spawned) {
				spawnAll();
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

					for (let i = 0; i < items.length; i++) {
						const el = stickerEls[i];
						if (!el) continue;
						const tr = world.getTransform(items[i].id);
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

{#if staticMode}
	<div class="static-pile" aria-hidden="true">
		{#each items as item, i (item.id)}
			<div
				class="sticker static-item"
				style:background-color={item.bg}
				style:color={item.fg}
				style:transform="rotate({i % 2 === 0 ? -2.5 : 2.5}deg)"
			>
				{item.label}
			</div>
		{/each}
	</div>
{:else}
	{#each items as item, i (item.id)}
		<div
			bind:this={stickerEls[i]}
			class="sticker physics-item"
			style:background-color={item.bg}
			style:color={item.fg}
			data-cursor="drag"
			aria-hidden="true"
		>
			{item.label}
		</div>
	{/each}
{/if}

<style>
	.sticker {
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
		box-shadow: 0 10px 20px -8px rgba(0, 0, 0, 0.35);
	}
	.physics-item {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 5;
		opacity: 0;
		will-change: transform;
		touch-action: pan-y;
	}
	.static-pile {
		position: absolute;
		right: 40px;
		bottom: 24px;
		z-index: 5;
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 10px;
		max-width: 440px;
		pointer-events: none;
	}
	.static-item {
		font-size: 16px;
		padding: 10px 18px;
	}
	@media (max-width: 900px) {
		.sticker {
			font-size: 15px;
			padding: 9px 16px;
			border-width: 3px;
		}
		.static-pile {
			right: 20px;
			bottom: 16px;
			max-width: 280px;
		}
	}
</style>

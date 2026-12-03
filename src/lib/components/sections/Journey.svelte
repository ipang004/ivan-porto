<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import type { Milestone } from '$lib/types/portfolio';

	let {
		milestones
	}: {
		milestones: Milestone[];
	} = $props();

	let timelineEl = $state<HTMLDivElement | null>(null);
	let scrollProgress = $state(1);

	function extractYear(period: string): string {
		const match = period.match(/\b(20\d{2})\b/);
		return match ? match[1] : period.slice(0, 4);
	}

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || !timelineEl) {
			scrollProgress = 1;
			return;
		}

		scrollProgress = 0;
		let rafId = 0;
		let inView = false;

		function update() {
			rafId = 0;
			if (!timelineEl) return;
			const rect = timelineEl.getBoundingClientRect();
			const vh = window.innerHeight || 1;
			const start = vh * 0.72;
			const raw = (start - rect.top) / Math.max(1, rect.height);
			scrollProgress = Math.max(0, Math.min(1, raw));
		}

		function schedule() {
			if (!rafId && inView) {
				rafId = requestAnimationFrame(update);
			}
		}

		const observer = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
				if (inView) schedule();
			},
			{ rootMargin: '120px 0px' }
		);
		observer.observe(timelineEl);

		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		update();

		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (rafId) cancelAnimationFrame(rafId);
		};
	});

	const dashOffset = $derived(1000 * (1 - scrollProgress));

	function isNodeActive(index: number, total: number, progress: number): boolean {
		if (total <= 1) return progress > 0.1;
		const threshold = (index + 0.25) / total;
		return progress >= threshold * 0.85;
	}
</script>

<section id="journey" class="journey-sec">
	<div class="ag-container">
		<SectionHeader
			index="05"
			label="Journey"
			title={['Path &', 'milestones.']}
			meta="{milestones.length} CHAPTERS"
		/>

		<div bind:this={timelineEl} class="timeline">
			<!-- Vertical SVG Rope -->
			<div class="rope-track" aria-hidden="true">
				<svg viewBox="0 0 40 1000" preserveAspectRatio="none" class="rope-svg">
					<path
						d="M20 0 L20 1000"
						fill="none"
						stroke="rgba(17,17,20,0.12)"
						stroke-width="15"
						pathLength="1000"
					/>
					<path
						d="M20 0 L20 1000"
						fill="none"
						stroke="#14141c"
						stroke-width="15"
						pathLength="1000"
						stroke-dasharray="1000"
						stroke-dashoffset={dashOffset}
					/>
					<path
						d="M20 0 L20 1000"
						fill="none"
						stroke="rgba(255,255,255,0.16)"
						stroke-width="1.5"
						pathLength="1000"
						stroke-dasharray="1000"
						stroke-dashoffset={dashOffset}
					/>
				</svg>
			</div>

			<ol class="entries">
				{#each milestones as item, i (item.title + item.period)}
					{@const active = isNodeActive(i, milestones.length, scrollProgress)}
					{@const side = i % 2 === 0 ? 'left' : 'right'}
					<li class="entry {side}">
						<div class="clip-node" class:active aria-hidden="true">
							<span class="clip-ring"></span>
						</div>

						<article class="entry-card" use:reveal={{ delay: i * 80 }}>
							<span class="ghost-year" aria-hidden="true">{extractYear(item.period)}</span>

							<div class="entry-top">
								<span class="type-pill mono-label">{item.type}</span>
								<span class="mono-label entry-period">{item.period}</span>
							</div>

							<h3 class="entry-title">{item.title}</h3>
							<p class="entry-org">{item.subtitle} · <span>{item.place}</span></p>

							<p class="entry-desc">{item.description}</p>

							{#if item.photo}
								<div class="entry-media">
									<img
										src={item.photo}
										alt={item.backDesc}
										width="520"
										height="280"
										loading="lazy"
										decoding="async"
									/>
								</div>
							{/if}
						</article>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>

<style>
	.journey-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper-alt);
		border-top: 1px solid var(--line);
		overflow: hidden;
	}
	.timeline {
		position: relative;
		padding-block: 24px;
	}
	.rope-track {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 50%;
		width: 40px;
		margin-left: -20px;
		pointer-events: none;
		z-index: 1;
	}
	.rope-svg {
		width: 100%;
		height: 100%;
		display: block;
	}
	.entries {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: clamp(44px, 6vw, 84px);
		position: relative;
		z-index: 2;
	}
	.entry {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 88px;
		align-items: start;
	}
	.entry.left .entry-card {
		grid-column: 1;
	}
	.entry.right .entry-card {
		grid-column: 2;
	}
	.clip-node {
		position: absolute;
		left: 50%;
		top: 32px;
		width: 30px;
		height: 30px;
		margin-left: -15px;
		border-radius: 50%;
		background: #141418;
		border: 3px solid var(--paper-alt);
		display: grid;
		place-items: center;
		z-index: 3;
		transition:
			transform 0.35s var(--ease-enter),
			background-color 0.35s ease;
	}
	.clip-ring {
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: rgba(239, 236, 228, 0.3);
		transition: background-color 0.35s ease;
	}
	.clip-node.active {
		transform: scale(1.18);
	}
	.clip-node.active .clip-ring {
		background: var(--lime);
	}
	.entry-card {
		position: relative;
		background: var(--paper);
		border: 1px solid var(--line);
		border-radius: 20px;
		padding: clamp(22px, 3vw, 32px);
		overflow: hidden;
		box-shadow: 0 22px 44px -26px rgba(17, 17, 20, 0.22);
	}
	.ghost-year {
		position: absolute;
		top: -12px;
		right: 12px;
		font-size: clamp(72px, 8vw, 128px);
		font-weight: 800;
		line-height: 1;
		letter-spacing: -0.05em;
		color: transparent;
		-webkit-text-stroke: 1.5px rgba(17, 17, 20, 0.1);
		pointer-events: none;
		user-select: none;
	}
	.entry-top {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 16px;
	}
	.type-pill {
		padding: 4px 12px;
		border-radius: 9999px;
		background: var(--ink);
		color: var(--lime);
		font-size: 10px;
	}
	.entry-period {
		color: var(--muted);
		font-size: 11px;
	}
	.entry-title {
		position: relative;
		margin: 0;
		font-size: clamp(24px, 2.6vw, 34px);
		font-weight: 650;
		letter-spacing: -0.03em;
		line-height: 1.15;
		color: var(--ink);
	}
	.entry-org {
		position: relative;
		margin: 6px 0 0;
		font-size: 15px;
		color: var(--muted);
	}
	.entry-org span {
		color: var(--ink);
		font-weight: 600;
	}
	.entry-desc {
		position: relative;
		margin: 16px 0 0;
		font-size: 15px;
		line-height: 1.65;
		color: var(--muted);
	}
	.entry-media {
		position: relative;
		margin-top: 20px;
		border-radius: 12px;
		overflow: hidden;
		border: 1px solid var(--line);
		background: #141418;
	}
	.entry-media img {
		display: block;
		width: 100%;
		height: 200px;
		object-fit: cover;
	}

	@media (max-width: 900px) {
		.rope-track {
			left: 16px;
			margin-left: -20px;
		}
		.entry {
			grid-template-columns: 1fr;
			gap: 0;
			padding-left: 42px;
		}
		.entry.left .entry-card,
		.entry.right .entry-card {
			grid-column: 1;
		}
		.clip-node {
			left: 16px;
			margin-left: -15px;
		}
	}
</style>

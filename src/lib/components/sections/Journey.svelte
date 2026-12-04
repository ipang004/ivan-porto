<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import PhotoLightbox from '$lib/components/ui/PhotoLightbox.svelte';
	import ServiceRecordCard from './journey/ServiceRecordCard.svelte';
	import {
		extractYear,
		type JourneyCardInput,
		type JourneyPhoto
	} from './journey/journeyMeta';

	let {
		milestones
	}: {
		milestones: JourneyCardInput[];
	} = $props();

	let timelineEl = $state<HTMLDivElement | null>(null);
	let scrollProgress = $state(1);
	let enteredCards = $state<Record<number, boolean>>({});
	let entryEls = $state<Array<HTMLLIElement | null>>([]);
	let reduceMotion = $state(false);

	// Lightbox state
	let lightboxPhotos = $state<JourneyPhoto[]>([]);
	let lightboxIndex = $state<number | null>(null);
	let lightboxTitle = $state('');

	function openLightbox(photos: JourneyPhoto[], photoIndex: number, title: string) {
		lightboxPhotos = photos;
		lightboxIndex = photoIndex;
		lightboxTitle = title;
	}

	function closeLightbox() {
		lightboxIndex = null;
	}

	function navigateLightbox(nextIndex: number) {
		lightboxIndex = nextIndex;
	}

	function isNodeActive(index: number, total: number, progress: number): boolean {
		if (total <= 1) return progress > 0.1;
		const threshold = (index + 0.25) / total;
		return progress >= threshold * 0.85;
	}

	const activeCardIndex = $derived.by(() => {
		if (milestones.length <= 1) return 0;
		let latest = 0;
		for (let i = 0; i < milestones.length; i++) {
			if (isNodeActive(i, milestones.length, scrollProgress)) {
				latest = i;
			}
		}
		return latest;
	});

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		reduceMotion = reduce;

		if (reduce || !timelineEl) {
			scrollProgress = 1;
			const allEntered: Record<number, boolean> = {};
			for (let i = 0; i < milestones.length; i++) allEntered[i] = true;
			enteredCards = allEntered;
			return;
		}

		scrollProgress = 0;
		let rafId = 0;
		let inView = false;
		let hidden = false;
		let isMobile = window.innerWidth <= 900;

		// Cached geometry for zero layout-thrash inside scroll/rAF loop
		let timelineTop = 0;
		let timelineHeight = 1;
		let vh = window.innerHeight || 1;
		let entryCenters: number[] = [];

		// Per-card spring state for scroll-velocity swing
		const angles: number[] = milestones.map(() => 0);
		const velocities: number[] = milestones.map(() => 0);
		const visibleMap: boolean[] = milestones.map(() => false);

		let lastScrollY = window.scrollY;
		let lastScrollTime = performance.now();
		let lastAppliedScrollY = -1;
		let scrollVelocity = 0; // px per frame-equivalent

		function measureLayout() {
			if (!timelineEl) return;
			vh = window.innerHeight || 1;
			isMobile = window.innerWidth <= 900;
			const sy = window.scrollY;
			const rect = timelineEl.getBoundingClientRect();
			timelineTop = rect.top + sy;
			timelineHeight = Math.max(1, rect.height);
			entryCenters = entryEls.map((el) => {
				if (!el) return timelineTop;
				const r = el.getBoundingClientRect();
				return r.top + sy + r.height * 0.5;
			});
		}

		function updateRopeProgress() {
			const sy = window.scrollY;
			const rectTop = timelineTop - sy;
			const start = vh * 0.72;
			const raw = (start - rectTop) / timelineHeight;
			scrollProgress = Math.max(0, Math.min(1, raw));
		}

		function onScroll() {
			const now = performance.now();
			const sy = window.scrollY;
			const dt = Math.max(8, now - lastScrollTime);
			const rawVel = ((sy - lastScrollY) / dt) * 16.667;
			scrollVelocity = Math.max(-60, Math.min(60, rawVel));
			lastScrollY = sy;
			lastScrollTime = now;

			if (inView) {
				updateRopeProgress();
				startLoop();
			}
		}

		function onResize() {
			measureLayout();
			updateRopeProgress();
			lastAppliedScrollY = -1;
			if (inView) startLoop();
		}

		function onVisibilityChange() {
			hidden = document.hidden;
			if (hidden && rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			}
		}

		function frame() {
			rafId = 0;
			if (!inView || hidden) return;

			// Decay scroll velocity when scrolling stops
			scrollVelocity *= 0.85;
			if (Math.abs(scrollVelocity) < 0.02) scrollVelocity = 0;

			const maxSwing = isMobile ? 1.8 : 3.5;
			const sy = window.scrollY;
			const scrollChanged = sy !== lastAppliedScrollY;
			lastAppliedScrollY = sy;
			const viewCenter = sy + vh * 0.5;
			let stillMoving = scrollVelocity !== 0;

			for (let i = 0; i < entryEls.length; i++) {
				const el = entryEls[i];
				if (!el || !visibleMap[i]) continue;

				// Alternating sign gives left/right cards natural opposite pendulum feel
				const dir = i % 2 === 0 ? 1 : -1;
				const target = Math.max(-maxSwing, Math.min(maxSwing, scrollVelocity * 0.09 * dir));

				// Damped spring (k = 0.1, damping = 0.14) that settles cleanly to 0
				const force = (target - angles[i]) * 0.1;
				velocities[i] = (velocities[i] + force) * 0.86;
				angles[i] += velocities[i];

				if (Math.abs(angles[i]) > 0.015 || Math.abs(velocities[i]) > 0.015) {
					stillMoving = true;
					el.style.setProperty('--swing-deg', `${angles[i].toFixed(2)}deg`);
				} else if (angles[i] !== 0 || velocities[i] !== 0) {
					angles[i] = 0;
					velocities[i] = 0;
					el.style.setProperty('--swing-deg', '0deg');
				}

				// Update parallax only when scroll position actually changed
				if (scrollChanged) {
					const center = entryCenters[i] ?? viewCenter;
					const norm = Math.max(-1, Math.min(1, (center - viewCenter) / Math.max(1, vh * 0.85)));
					el.style.setProperty('--photo-py', `${(norm * 8).toFixed(1)}px`);
					el.style.setProperty('--year-py', `${(norm * -14).toFixed(1)}px`);
				}
			}

			// Stop rAF completely once settled (0% idle CPU usage)
			if (stillMoving) {
				rafId = requestAnimationFrame(frame);
			}
		}

		function startLoop() {
			if (!rafId && inView && !hidden) {
				rafId = requestAnimationFrame(frame);
			}
		}

		// Timeline visibility observer
		const timelineObserver = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
				if (inView) {
					measureLayout();
					updateRopeProgress();
					startLoop();
				} else if (rafId) {
					cancelAnimationFrame(rafId);
					rafId = 0;
				}
			},
			{ rootMargin: '160px 0px' }
		);
		timelineObserver.observe(timelineEl);

		// Per-card visibility + one-shot entrance observer
		const cardObserver = new IntersectionObserver(
			(entries) => {
				let changed = false;
				for (const entry of entries) {
					const idx = Number((entry.target as HTMLElement).dataset.entryIndex);
					if (Number.isNaN(idx)) continue;
					visibleMap[idx] = entry.isIntersecting;
					if (entry.isIntersecting && !enteredCards[idx]) {
						enteredCards[idx] = true;
						changed = true;
					}
				}
				if (changed) {
					enteredCards = { ...enteredCards };
				}
			},
			{ rootMargin: '80px 0px -40px 0px', threshold: 0.08 }
		);

		for (const el of entryEls) {
			if (el) cardObserver.observe(el);
		}

		const resizeObserver = new ResizeObserver(() => {
			measureLayout();
			updateRopeProgress();
		});
		resizeObserver.observe(timelineEl);

		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onResize, { passive: true });
		document.addEventListener('visibilitychange', onVisibilityChange);

		measureLayout();
		updateRopeProgress();

		return () => {
			timelineObserver.disconnect();
			cardObserver.disconnect();
			resizeObserver.disconnect();
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onResize);
			document.removeEventListener('visibilitychange', onVisibilityChange);
			if (rafId) cancelAnimationFrame(rafId);
		};
	});

	const dashOffset = $derived(1000 * (1 - scrollProgress));
</script>

<section id="journey" class="journey-sec">
	<div class="ag-container">
		<SectionHeader
			index="05"
			label="Journey"
			title={['Path &', 'milestones.']}
			meta="{milestones.length} {milestones.length === 1 ? 'milestone' : 'milestones'}"
		/>

		<div bind:this={timelineEl} class="timeline">
			<!-- Vertical SVG Rope (unchanged drawing logic, position, thickness & scroll behaviour) -->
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
				{#each milestones as item, i (item.title + item.period + i)}
					{@const nodeActive = isNodeActive(i, milestones.length, scrollProgress)}
					{@const cardActive = reduceMotion || i === activeCardIndex}
					{@const side = i % 2 === 0 ? 'left' : 'right'}
					{@const oppositeSide = side === 'left' ? 'right' : 'left'}
					<li
						bind:this={entryEls[i]}
						data-entry-index={i}
						class="entry {side}"
					>
						<div class="clip-node" class:active={nodeActive} aria-hidden="true">
							<span class="clip-ring"></span>
						</div>

						<!-- Desktop ghost year in the opposite gutter next to the node (zero text overlap) -->
						<div class="gutter-year {oppositeSide}" class:active={cardActive} aria-hidden="true">
							<span class="gutter-year-num">{extractYear(item.period)}</span>
						</div>

						<div class="card-col {side}">
							<ServiceRecordCard
								{item}
								index={i}
								{side}
								active={cardActive}
								entered={reduceMotion || Boolean(enteredCards[i])}
								onOpenLightbox={openLightbox}
							/>
						</div>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>

<PhotoLightbox
	photos={lightboxPhotos}
	activeIndex={lightboxIndex}
	title={lightboxTitle}
	onClose={closeLightbox}
	onNavigate={navigateLightbox}
/>

<style>
	.journey-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper-alt);
		border-top: 1px solid var(--line);
		overflow-x: clip;
	}
	.timeline {
		position: relative;
		padding-block: 24px 40px;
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
		gap: clamp(44px, 5.5vw, 76px);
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
	.card-col.left {
		grid-column: 1;
		grid-row: 1;
	}
	.card-col.right {
		grid-column: 2;
		grid-row: 1;
	}
	.gutter-year {
		grid-row: 1;
		position: sticky;
		top: 120px;
		display: flex;
		align-items: flex-start;
		pointer-events: none;
		user-select: none;
		padding-top: 8px;
	}
	.gutter-year.right {
		grid-column: 2;
		justify-content: flex-start;
	}
	.gutter-year.left {
		grid-column: 1;
		justify-content: flex-end;
	}
	.gutter-year-num {
		display: block;
		font-size: clamp(64px, 7.5vw, 112px);
		font-weight: 800;
		line-height: 0.9;
		letter-spacing: -0.05em;
		color: transparent;
		-webkit-text-stroke: 1.5px rgba(17, 17, 20, 0.11);
		transform: translate3d(0, var(--year-py, 0px), 0);
		transition: -webkit-text-stroke-color 0.4s ease;
	}
	.gutter-year.active .gutter-year-num {
		-webkit-text-stroke-color: rgba(17, 17, 20, 0.2);
	}
	.clip-node {
		position: absolute;
		left: 50%;
		top: 24px;
		width: 30px;
		height: 30px;
		margin-left: -15px;
		border-radius: 50%;
		background: #141418;
		border: 3px solid var(--paper-alt);
		display: grid;
		place-items: center;
		z-index: 4;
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

	@media (max-width: 900px) {
		.rope-track {
			left: 16px;
			margin-left: -20px;
		}
		.entry {
			grid-template-columns: 1fr;
			gap: 0;
			padding-left: 48px;
		}
		.card-col.left,
		.card-col.right {
			grid-column: 1;
			grid-row: 1;
		}
		.gutter-year {
			display: none;
		}
		.clip-node {
			left: 16px;
			top: 17px;
			margin-left: -15px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gutter-year-num {
			transform: none;
		}
	}
</style>

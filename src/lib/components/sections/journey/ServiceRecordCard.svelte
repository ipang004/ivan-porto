<script lang="ts">
	import { tilt } from '$lib/actions/tilt';
	import PhotoPrint from './PhotoPrint.svelte';
	import {
		extractChips,
		formatRecordCode,
		normalizePhotos,
		parsePeriodMeta,
		resolveTypeBadge,
		splitTitleLines,
		type JourneyCardInput,
		type JourneyPhoto
	} from './journeyMeta';

	let {
		item,
		index,
		side,
		active = false,
		entered = true,
		onOpenLightbox
	}: {
		item: JourneyCardInput;
		index: number;
		side: 'left' | 'right';
		active?: boolean;
		entered?: boolean;
		onOpenLightbox: (photos: JourneyPhoto[], photoIndex: number, title: string) => void;
	} = $props();

	const meta = $derived(parsePeriodMeta(item.period));
	const badge = $derived(resolveTypeBadge(item.type));
	const recordCode = $derived(formatRecordCode(item.period, index));
	const photos = $derived(normalizePhotos(item));
	const chips = $derived(extractChips(item));
	const titleLines = $derived(splitTitleLines(item.title));
</script>

<div class="record-pivot {side}" class:active class:entered>
	<!-- Clean lanyard strap + small metal clip connecting rope node to card slot tab -->
	<div class="attachment {side}" class:active class:entered aria-hidden="true">
		<div class="strap"></div>
		<svg class="metal-clip" viewBox="0 0 26 18" width="26" height="18">
			<rect x="0" y="4" width="8" height="10" rx="2" fill="#8f96a5" />
			<circle cx="12" cy="9" r="5" fill="none" stroke="#cfd4de" stroke-width="2.2" />
			<rect x="16" y="5" width="10" height="8" rx="2" fill="#a9afbc" />
		</svg>
	</div>

	<!-- Card unfolds smoothly from the attachment point -->
	<div class="record-unfold {side}" class:entered>
		<article class="record-card" class:active use:tilt={{ maxDeg: 2.5, perspective: 1100 }}>
			<!-- Hardware Detail #1: Subtle slot tab -->
			<div class="slot-tab {side}" aria-hidden="true">
				<span class="slot-hole"></span>
			</div>

			<!-- Clipped surface layer for soft-light sheen & subtle mobile year -->
			<div class="record-surface" aria-hidden="true">
				<span class="record-sheen"></span>
				<span class="mobile-ghost-year">{meta.year}</span>
			</div>

			<div class="record-body">
				<!-- Clean header row -->
				<header class="record-head" class:entered>
					<span class="type-pill mono-label variant-{badge.variant}">{badge.label}</span>

					<div class="meta-right">
						{#if meta.datetime}
							<time class="mono-label entry-period" datetime={meta.datetime}>{item.period}</time>
						{:else}
							<span class="mono-label entry-period">{item.period}</span>
						{/if}

						<!-- Hardware Detail #2: Quiet status indicator -->
						{#if meta.status === 'in_progress'}
							<span class="status-tag in-progress mono-label">
								<span class="pulse-dot" aria-hidden="true"></span>
								IN PROGRESS
							</span>
						{:else if meta.status === 'completed'}
							<span class="status-tag completed mono-label">COMPLETED</span>
						{/if}
					</div>
				</header>

				<!-- Title with crisp mask-up reveal -->
				<h3 class="record-title">
					{#each titleLines as line, li (line + li)}
						<span class="title-mask">
							<span
								class="title-line"
								class:entered
								style="transition-delay: {110 + li * 60}ms;"
							>
								{line}
							</span>
						</span>
					{/each}
				</h3>

				<!-- Org / subtitle -->
				<p class="record-org" class:entered>
					{item.subtitle}
					{#if item.place}
						<span class="org-sep" aria-hidden="true">·</span>
						<strong class="org-place">{item.place}</strong>
					{/if}
				</p>

				<!-- Description -->
				<p class="record-desc" class:entered>{item.description}</p>

				<!-- Optional skills / tags -->
				{#if chips.length > 0}
					<ul class="record-chips" class:entered aria-label="Skills and tags">
						{#each chips as chip (chip)}
							<li class="chip mono-label">{chip}</li>
						{/each}
					</ul>
				{/if}
			</div>

			<!-- Uncropped Photo Print -->
			{#if photos.length > 0}
				<div class="record-photo-slot">
					<PhotoPrint
						{photos}
						{index}
						{side}
						{entered}
						onOpen={(photoIdx) => onOpenLightbox(photos, photoIdx, item.title)}
					/>
				</div>
			{/if}

			<!-- Hardware Detail #3: Minimal footer barcode strip -->
			<footer class="record-foot" class:entered>
				<span class="foot-barcode barcode-strip" aria-hidden="true"></span>
				<span class="mono-label foot-code">
					{recordCode}{#if meta.duration} · {meta.duration}{/if}
				</span>
			</footer>
		</article>
	</div>
</div>

<style>
	.record-pivot {
		position: relative;
		width: 100%;
		max-width: 560px;
		perspective: 1100px;
		transform: rotate(var(--swing-deg, 0deg));
		will-change: transform;
		transition: opacity 0.4s var(--ease-enter);
	}

	.record-pivot.left {
		margin-left: auto;
		transform-origin: calc(100% + 44px) 38px;
	}

	.record-pivot.right {
		margin-right: auto;
		transform-origin: -44px 38px;
	}

	.record-pivot:not(.active) {
		opacity: 0.72;
	}

	.record-pivot.active {
		opacity: 1;
	}

	/* === Clean Lanyard Strap + Metal Clip === */
	.attachment {
		position: absolute;
		top: 30px;
		width: 52px;
		height: 18px;
		display: flex;
		align-items: center;
		pointer-events: none;
		z-index: 3;
	}

	.attachment.left {
		right: -45px;
		flex-direction: row-reverse;
	}

	.attachment.right {
		left: -45px;
		flex-direction: row;
	}

	.strap {
		flex: 1;
		height: 10px;
		background: linear-gradient(180deg, #24242d 0%, #14141c 60%, #0e0e12 100%);
		border-block: 1px solid rgba(255, 255, 255, 0.1);
		transform: scaleX(0);
		transition:
			transform 0.5s var(--ease-enter),
			border-color 0.35s ease;
	}

	.attachment.left .strap {
		transform-origin: right center;
	}

	.attachment.right .strap {
		transform-origin: left center;
	}

	.attachment.entered .strap {
		transform: scaleX(1);
	}

	.attachment.active .strap {
		border-block-color: var(--lime);
	}

	.metal-clip {
		flex-shrink: 0;
		width: 20px;
		height: 14px;
		margin-inline: -3px;
		opacity: 0;
		transition: opacity 0.3s var(--ease-enter) 0.1s;
	}

	.attachment.entered .metal-clip {
		opacity: 1;
	}

	.attachment.left .metal-clip {
		transform: scaleX(-1);
	}

	/* === Smooth Card Entrance === */
	.record-unfold {
		opacity: 0;
		transform: rotateX(-6deg) translate3d(0, 14px, 0);
		transform-origin: 50% 38px;
		transition:
			opacity 0.65s var(--ease-enter) 0.06s,
			transform 0.7s var(--ease-enter) 0.06s;
	}

	.record-unfold.entered {
		opacity: 1;
		transform: rotateX(0deg) translate3d(0, 0, 0);
	}

	/* === Clean Printed Service Record Card === */
	.record-card {
		position: relative;
		background: #f6f4ec;
		border: 1.5px solid rgba(17, 17, 20, 0.85);
		border-radius: 18px;
		padding: clamp(22px, 2.4vw, 28px);
		box-shadow: 4px 4px 0 rgba(17, 17, 20, 0.85);
		transition:
			transform 0.35s var(--ease-enter),
			box-shadow 0.35s var(--ease-enter);
		transform-style: preserve-3d;
	}

	.record-card.active {
		transform: translate3d(0, -3px, 0);
		box-shadow: 5px 7px 0 rgba(17, 17, 20, 0.88);
	}

	/* Subtle slot tab on the rope-facing edge */
	.slot-tab {
		position: absolute;
		top: 21px;
		width: 14px;
		height: 36px;
		background: #141418;
		display: grid;
		place-items: center;
		z-index: 2;
	}

	.slot-tab.left {
		right: -10px;
		border-radius: 0 7px 7px 0;
	}

	.slot-tab.right {
		left: -10px;
		border-radius: 7px 0 0 7px;
	}

	.slot-hole {
		width: 4px;
		height: 18px;
		border-radius: 4px;
		background: var(--paper-alt);
	}

	.record-surface {
		position: absolute;
		inset: 0;
		border-radius: 16px;
		overflow: hidden;
		pointer-events: none;
		z-index: 0;
	}

	.record-sheen {
		position: absolute;
		inset: 0;
		mix-blend-mode: soft-light;
		opacity: 0;
		background: linear-gradient(
			115deg,
			transparent 28%,
			rgba(255, 255, 255, 0.8) 46%,
			rgba(160, 140, 255, 0.38) 52%,
			transparent 68%
		);
		background-size: 260% 100%;
		background-position: var(--sheen-x, 50%) 0;
		transition: opacity 0.3s ease;
	}

	@media (hover: hover) and (pointer: fine) {
		.record-card:hover .record-sheen {
			opacity: 0.7;
		}
	}

	.mobile-ghost-year {
		display: none;
	}

	.record-body {
		position: relative;
		z-index: 1;
	}

	/* === Header Row === */
	.record-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px 12px;
		margin-bottom: 16px;
		opacity: 0;
		transform: translate3d(0, 6px, 0);
		transition:
			opacity 0.45s var(--ease-enter) 0.12s,
			transform 0.45s var(--ease-enter) 0.12s;
	}

	.record-head.entered {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.type-pill {
		display: inline-flex;
		align-items: center;
		padding: 4px 10px;
		border-radius: 9999px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.04em;
		line-height: 1;
	}

	.type-pill.variant-indigo {
		background: var(--accent);
		color: #ffffff;
	}

	.type-pill.variant-lime {
		background: var(--lime);
		color: var(--ink);
		border: 1px solid rgba(17, 17, 20, 0.25);
	}

	.type-pill.variant-ink {
		background: var(--ink);
		color: var(--paper);
	}

	.type-pill.variant-neutral {
		background: var(--paper-alt);
		color: var(--ink);
		border: 1px solid rgba(17, 17, 20, 0.2);
	}

	.meta-right {
		display: inline-flex;
		align-items: center;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 8px;
	}

	.entry-period {
		color: var(--muted);
		font-size: 11px;
		letter-spacing: 0.04em;
	}

	.status-tag {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 2px 7px;
		border-radius: 9999px;
		font-size: 10px;
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	.status-tag.in-progress {
		background: var(--ink);
		color: var(--lime);
	}

	.status-tag.completed {
		background: rgba(17, 17, 20, 0.06);
		color: var(--muted);
	}

	.pulse-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--lime);
		box-shadow: 0 0 0 0 rgba(215, 255, 63, 0.7);
		animation: status-pulse 2s infinite;
	}

	@keyframes status-pulse {
		70% {
			box-shadow: 0 0 0 6px rgba(215, 255, 63, 0);
		}
		100% {
			box-shadow: 0 0 0 0 rgba(215, 255, 63, 0);
		}
	}

	/* === Title & Hierarchy === */
	.record-title {
		margin: 0;
		font-size: clamp(24px, 2.5vw, 34px);
		font-weight: 600;
		letter-spacing: -0.03em;
		line-height: 1.12;
		color: var(--ink);
		overflow-wrap: break-word;
	}

	.title-mask {
		display: block;
		overflow: hidden;
		padding-bottom: 0.05em;
	}

	.title-line {
		display: block;
		transform: translate3d(0, 108%, 0);
		transition: transform 0.65s var(--ease-enter);
	}

	.title-line.entered {
		transform: translate3d(0, 0, 0);
	}

	.record-org {
		margin: 8px 0 0;
		font-size: 14.5px;
		line-height: 1.45;
		color: var(--muted);
		opacity: 0;
		transform: translate3d(0, 6px, 0);
		transition:
			opacity 0.5s var(--ease-enter) 0.16s,
			transform 0.5s var(--ease-enter) 0.16s;
	}

	.record-org.entered {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.org-sep {
		margin-inline: 5px;
		opacity: 0.5;
	}

	.org-place {
		color: var(--ink);
		font-weight: 600;
	}

	.record-desc {
		margin: 12px 0 0;
		max-width: 60ch;
		font-size: 15px;
		line-height: 1.65;
		color: var(--muted);
		opacity: 0;
		transform: translate3d(0, 8px, 0);
		transition:
			opacity 0.5s var(--ease-enter) 0.2s,
			transform 0.5s var(--ease-enter) 0.2s;
	}

	.record-desc.entered {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.record-chips {
		list-style: none;
		margin: 12px 0 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		opacity: 0;
		transform: translate3d(0, 6px, 0);
		transition:
			opacity 0.5s var(--ease-enter) 0.24s,
			transform 0.5s var(--ease-enter) 0.24s;
	}

	.record-chips.entered {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.chip {
		padding: 3px 8px;
		border-radius: 5px;
		background: var(--paper-alt);
		border: 1px solid rgba(17, 17, 20, 0.16);
		color: var(--ink);
		font-size: 10.5px;
	}

	.record-photo-slot {
		position: relative;
		z-index: 2;
	}

	/* === Minimal Footer Strip === */
	.record-foot {
		position: relative;
		z-index: 1;
		margin-top: 18px;
		padding-top: 12px;
		border-top: 1px solid var(--line);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		opacity: 0;
		transition: opacity 0.5s var(--ease-enter) 0.25s;
	}

	.record-foot.entered {
		opacity: 1;
	}

	.foot-barcode {
		flex: 0 1 92px;
		height: 11px;
		opacity: 0.55;
		border-radius: 1px;
	}

	.foot-code {
		font-size: 10.5px;
		color: var(--muted);
		letter-spacing: 0.05em;
		white-space: nowrap;
	}

	/* === Responsive (< 900px) === */
	@media (max-width: 900px) {
		.record-pivot,
		.record-pivot.left,
		.record-pivot.right {
			margin-inline: 0;
			max-width: 100%;
			transform-origin: -24px 30px;
		}

		.attachment,
		.attachment.left,
		.attachment.right {
			left: -35px;
			right: auto;
			top: 23px;
			width: 38px;
			flex-direction: row;
		}

		.attachment.left .strap {
			transform-origin: left center;
		}

		.attachment.left .metal-clip {
			transform: none;
		}

		.slot-tab,
		.slot-tab.left,
		.slot-tab.right {
			left: -9px;
			right: auto;
			top: 16px;
			width: 12px;
			height: 32px;
			border-radius: 6px 0 0 6px;
		}

		.slot-hole {
			width: 3.5px;
			height: 16px;
		}

		.record-card {
			padding: 20px 18px 18px;
			box-shadow: 3px 3px 0 rgba(17, 17, 20, 0.85);
		}

		.record-card.active {
			transform: translate3d(0, -2px, 0);
			box-shadow: 4px 5px 0 rgba(17, 17, 20, 0.88);
		}

		.record-head {
			align-items: flex-start;
			gap: 8px;
			margin-bottom: 14px;
		}

		.meta-right {
			justify-content: flex-start;
		}

		.record-title {
			font-size: clamp(22px, 6.2vw, 28px);
		}

		.record-desc {
			font-size: 14.5px;
		}

		.mobile-ghost-year {
			display: block;
			position: absolute;
			right: -6px;
			bottom: 20px;
			font-size: 68px;
			font-weight: 800;
			line-height: 0.85;
			letter-spacing: -0.05em;
			color: rgba(17, 17, 20, 0.07);
			pointer-events: none;
			user-select: none;
		}

		.foot-barcode {
			flex-basis: 68px;
			height: 10px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.record-pivot,
		.record-unfold,
		.record-head,
		.title-line,
		.record-org,
		.record-desc,
		.record-chips,
		.record-foot,
		.strap,
		.metal-clip {
			opacity: 1 !important;
			transform: none !important;
			transition: none !important;
		}
		.pulse-dot {
			animation: none;
		}
	}
</style>

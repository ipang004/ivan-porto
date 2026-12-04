<script lang="ts">
	import type { JourneyPhoto } from './journeyMeta';

	let {
		photos,
		index,
		side,
		entered = true,
		onOpen
	}: {
		photos: JourneyPhoto[];
		index: number;
		side: 'left' | 'right';
		entered?: boolean;
		onOpen: (photoIndex: number) => void;
	} = $props();

	let loadedDims = $state<Record<number, { w: number; h: number }>>({});

	const visiblePhotos = $derived(photos.slice(0, 3));
	const isStack = $derived(visiblePhotos.length > 1);
	const baseTilt = $derived(index % 2 === 0 ? -1 : 1);

	function getAspectStyle(photo: JourneyPhoto, idx: number): string {
		const dims = loadedDims[idx];
		const w = dims?.w ?? photo.width;
		const h = dims?.h ?? photo.height;
		if (w && h) {
			return `aspect-ratio: ${w} / ${h};`;
		}
		return 'aspect-ratio: 4 / 3;';
	}

	function handleLoad(idx: number, e: Event) {
		const img = e.currentTarget as HTMLImageElement;
		if (img.naturalWidth > 0 && img.naturalHeight > 0) {
			loadedDims = {
				...loadedDims,
				[idx]: { w: img.naturalWidth, h: img.naturalHeight }
			};
		}
	}
</script>

{#if visiblePhotos.length > 0}
	<div
		class="print-anchor {side}"
		class:entered
		class:is-stack={isStack}
		style="--base-rot: {baseTilt}deg;"
	>
		<div class="print-parallax">
			{#if !isStack}
				{@const photo = visiblePhotos[0]}
				<button
					type="button"
					class="photo-print single"
					data-cursor="view"
					aria-label="View full photo: {photo.caption}"
					onclick={() => onOpen(0)}
				>
					<span class="print-stage" style={getAspectStyle(photo, 0)}>
						<img
							class="print-backdrop"
							src={photo.src}
							alt=""
							aria-hidden="true"
							loading="lazy"
							decoding="async"
						/>
						<img
							class="print-img"
							src={photo.src}
							alt={photo.alt}
							width={photo.width}
							height={photo.height}
							style:object-position={photo.focalPoint ?? '50% 25%'}
							loading="lazy"
							decoding="async"
							onload={(e) => handleLoad(0, e)}
						/>
					</span>
					<span class="print-caption mono-label">{photo.caption}</span>
				</button>
			{:else}
				<div class="print-stack" role="group" aria-label="Photo prints ({photos.length} images)">
					{#each visiblePhotos as photo, idx (photo.src + idx)}
						<button
							type="button"
							class="photo-print stack-item stack-{idx}"
							data-cursor="view"
							aria-label="View photo {idx + 1} of {photos.length}: {photo.caption}"
							onclick={() => onOpen(idx)}
						>
							<span class="print-stage" style={getAspectStyle(photo, idx)}>
								<img
									class="print-backdrop"
									src={photo.src}
									alt=""
									aria-hidden="true"
									loading="lazy"
									decoding="async"
								/>
								<img
									class="print-img"
									src={photo.src}
									alt={photo.alt}
									width={photo.width}
									height={photo.height}
									style:object-position={photo.focalPoint ?? '50% 25%'}
									loading="lazy"
									decoding="async"
									onload={(e) => handleLoad(idx, e)}
								/>
							</span>
							<span class="print-caption mono-label">
								<span>{photo.caption}</span>
								{#if idx === 0}
									<span class="stack-count">+{photos.length}</span>
								{/if}
							</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.print-anchor {
		position: relative;
		z-index: 2;
		margin-top: 18px;
		width: 100%;
		opacity: 0;
		transform: translate3d(0, 14px, 0) rotate(calc(var(--base-rot) * 1.4));
		transition:
			opacity 0.7s var(--ease-enter) 0.18s,
			transform 0.75s var(--ease-enter) 0.18s;
	}

	.print-anchor.entered {
		opacity: 1;
		transform: translate3d(0, 0, 0) rotate(0deg);
	}

	.print-parallax {
		transform: translate3d(0, var(--photo-py, 0px), 0);
		will-change: transform;
	}

	.photo-print {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 100%;
		padding: 7px 7px 9px;
		background: #ffffff;
		border: 1px solid rgba(17, 17, 20, 0.22);
		border-radius: 8px;
		box-shadow: 0 8px 20px -12px rgba(17, 17, 20, 0.28);
		text-align: left;
		cursor: pointer;
		transform: rotate(var(--base-rot));
		transform-origin: 50% 20%;
		transition:
			transform 0.35s var(--ease-enter),
			box-shadow 0.35s var(--ease-enter),
			border-color 0.25s ease;
	}

	.photo-print:hover,
	.photo-print:focus-visible {
		transform: translate3d(0, -3px, 0) rotate(0deg);
		border-color: rgba(17, 17, 20, 0.65);
		box-shadow: 0 14px 28px -12px rgba(17, 17, 20, 0.36);
	}

	.print-stage {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		max-width: 100%;
		max-height: min(36vh, 270px);
		overflow: hidden;
		background: #141418;
		border-radius: 5px;
	}

	/* Blurred scaled copy as letterbox backdrop so there is zero cropping */
	.print-backdrop {
		position: absolute;
		inset: -12%;
		width: 124%;
		height: 124%;
		object-fit: cover;
		filter: blur(18px) saturate(0.85) brightness(0.75);
		transform: scale(1.08);
		pointer-events: none;
		user-select: none;
	}

	.print-img {
		position: relative;
		z-index: 1;
		display: block;
		width: 100%;
		height: 100%;
		max-width: 100%;
		max-height: min(36vh, 270px);
		object-fit: contain;
		user-select: none;
	}

	.print-caption {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
		margin-top: 7px;
		padding-inline: 2px;
		font-size: 10px;
		line-height: 1.4;
		color: var(--muted);
		letter-spacing: 0.04em;
	}

	.stack-count {
		flex-shrink: 0;
		padding: 1px 6px;
		border-radius: 9999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 10px;
		font-weight: 600;
	}

	/* Fanned stack for multiple photos (max 3 visible) */
	.print-stack {
		position: relative;
		padding-top: 6px;
		padding-bottom: 6px;
	}

	.stack-item.stack-0 {
		position: relative;
		z-index: 3;
	}

	.stack-item.stack-1,
	.stack-item.stack-2 {
		position: absolute;
		inset: 6px 0 auto 0;
		width: 100%;
	}

	.stack-item.stack-1 {
		z-index: 2;
		transform: translate3d(6px, 4px, 0) rotate(2.2deg);
	}

	.stack-item.stack-2 {
		z-index: 1;
		transform: translate3d(-6px, 7px, 0) rotate(-2.5deg);
	}

	.print-stack:hover .stack-item.stack-0,
	.print-stack:focus-within .stack-item.stack-0 {
		transform: translate3d(0, -4px, 0) rotate(-0.8deg);
	}

	.print-stack:hover .stack-item.stack-1,
	.print-stack:focus-within .stack-item.stack-1 {
		transform: translate3d(14px, 7px, 0) rotate(4deg);
	}

	.print-stack:hover .stack-item.stack-2,
	.print-stack:focus-within .stack-item.stack-2 {
		transform: translate3d(-14px, 10px, 0) rotate(-4.5deg);
	}

	.stack-item:hover,
	.stack-item:focus-visible {
		z-index: 5;
	}

	@media (max-width: 900px) {
		.photo-print {
			transform: rotate(0deg);
		}
		.print-stage,
		.print-img {
			max-height: min(38vh, 260px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.print-anchor {
			opacity: 1;
			transform: none;
			transition: none;
		}
		.print-parallax {
			transform: none;
		}
		.photo-print,
		.photo-print:hover {
			transition: none;
		}
	}
</style>

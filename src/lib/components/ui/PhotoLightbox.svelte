<script lang="ts">
	import { tick } from 'svelte';
	import type { JourneyPhoto } from '$lib/components/sections/journey/journeyMeta';

	let {
		photos,
		activeIndex,
		title,
		onClose,
		onNavigate
	}: {
		photos: JourneyPhoto[];
		activeIndex: number | null;
		title: string;
		onClose: () => void;
		onNavigate: (nextIndex: number) => void;
	} = $props();

	let dialogEl = $state<HTMLDivElement | null>(null);
	let closeBtnEl = $state<HTMLButtonElement | null>(null);
	let previousFocus: HTMLElement | null = null;

	const isOpen = $derived(
		activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length
	);
	const current = $derived(isOpen && activeIndex !== null ? photos[activeIndex] : null);
	const hasMultiple = $derived(photos.length > 1);

	function goPrev() {
		if (!hasMultiple || activeIndex === null) return;
		onNavigate((activeIndex - 1 + photos.length) % photos.length);
	}

	function goNext() {
		if (!hasMultiple || activeIndex === null) return;
		onNavigate((activeIndex + 1) % photos.length);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!isOpen) return;
		if (e.key === 'Escape') {
			e.preventDefault();
			onClose();
			return;
		}
		if (hasMultiple && e.key === 'ArrowLeft') {
			e.preventDefault();
			goPrev();
			return;
		}
		if (hasMultiple && e.key === 'ArrowRight') {
			e.preventDefault();
			goNext();
			return;
		}
		if (e.key === 'Tab' && dialogEl) {
			const focusables = Array.from(
				dialogEl.querySelectorAll<HTMLElement>(
					'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
				)
			);
			if (focusables.length === 0) return;
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		}
	}

	$effect(() => {
		if (typeof document === 'undefined') return;
		if (isOpen) {
			previousFocus =
				document.activeElement instanceof HTMLElement ? document.activeElement : null;
			document.body.classList.add('locked');
			tick().then(() => {
				closeBtnEl?.focus();
			});
		} else {
			document.body.classList.remove('locked');
			if (previousFocus) {
				const target = previousFocus;
				previousFocus = null;
				target.focus();
			}
		}
		return () => {
			document.body.classList.remove('locked');
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen && current && activeIndex !== null}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		bind:this={dialogEl}
		class="lb-backdrop"
		role="dialog"
		aria-modal="true"
		aria-labelledby="lb-caption"
		tabindex="-1"
		onclick={(e) => {
			if (e.target === e.currentTarget) onClose();
		}}
	>
		<div class="lb-sheet">
			<div class="lb-bar">
				<span class="mono-label lb-title">{title}</span>
				<div class="lb-bar-right">
					{#if hasMultiple}
						<span class="mono-label lb-counter">
							{String(activeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
						</span>
					{/if}
					<button
						bind:this={closeBtnEl}
						type="button"
						class="lb-close mono-label"
						onclick={onClose}
						aria-label="Close photo lightbox"
					>
						ESC / CLOSE ✕
					</button>
				</div>
			</div>

			<div class="lb-stage">
				{#if hasMultiple}
					<button
						type="button"
						class="lb-nav lb-prev mono-label"
						onclick={goPrev}
						aria-label="Previous photo"
					>
						←
					</button>
				{/if}

				<figure class="lb-figure">
					<div class="lb-frame">
						<img
							src={current.src}
							alt={current.alt}
							width={current.width}
							height={current.height}
							decoding="async"
						/>
					</div>
					<figcaption id="lb-caption" class="lb-caption mono-label">
						{current.caption}
					</figcaption>
				</figure>

				{#if hasMultiple}
					<button
						type="button"
						class="lb-nav lb-next mono-label"
						onclick={goNext}
						aria-label="Next photo"
					>
						→
					</button>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.lb-backdrop {
		position: fixed;
		inset: 0;
		z-index: 160;
		background: rgba(17, 17, 20, 0.84);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: clamp(16px, 3vw, 32px);
		animation: lb-fade 0.2s var(--ease-enter) both;
	}

	.lb-sheet {
		width: min(1040px, 100%);
		max-height: 92vh;
		display: flex;
		flex-direction: column;
		gap: 16px;
		animation: lb-rise 0.28s var(--ease-enter) both;
	}

	.lb-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		color: var(--paper);
	}

	.lb-title {
		color: rgba(239, 236, 228, 0.8);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.lb-bar-right {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-shrink: 0;
	}

	.lb-counter {
		color: var(--lime);
	}

	.lb-close {
		padding: 8px 14px;
		border-radius: 9999px;
		border: 1.5px solid rgba(239, 236, 228, 0.28);
		background: rgba(17, 17, 20, 0.9);
		color: var(--paper);
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			color 0.2s ease,
			border-color 0.2s ease;
	}

	.lb-close:hover,
	.lb-close:focus-visible {
		background: var(--lime);
		color: var(--ink);
		border-color: var(--lime);
	}

	.lb-stage {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		min-height: 0;
	}

	.lb-figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		max-width: 100%;
	}

	.lb-frame {
		background: #fbfaf6;
		padding: 10px;
		border-radius: 6px;
		border: 2px solid var(--ink);
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
		display: flex;
		align-items: center;
		justify-content: center;
		max-width: 100%;
	}

	.lb-frame img {
		display: block;
		max-width: min(82vw, 900px);
		max-height: 72vh;
		width: auto;
		height: auto;
		object-fit: contain;
		border-radius: 2px;
	}

	.lb-caption {
		color: rgba(239, 236, 228, 0.88);
		text-align: center;
		max-width: 68ch;
		line-height: 1.5;
	}

	.lb-nav {
		flex-shrink: 0;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1.5px solid rgba(239, 236, 228, 0.35);
		background: rgba(17, 17, 20, 0.9);
		color: var(--paper);
		display: grid;
		place-items: center;
		font-size: 16px;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			color 0.2s ease,
			border-color 0.2s ease;
	}

	.lb-nav:hover,
	.lb-nav:focus-visible {
		background: var(--lime);
		color: var(--ink);
		border-color: var(--lime);
	}

	@keyframes lb-fade {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes lb-rise {
		from {
			opacity: 0;
			transform: translate3d(0, 12px, 0) scale(0.98);
		}
		to {
			opacity: 1;
			transform: translate3d(0, 0, 0) scale(1);
		}
	}

	@media (max-width: 640px) {
		.lb-stage {
			gap: 8px;
		}
		.lb-nav {
			width: 36px;
			height: 36px;
			font-size: 14px;
		}
		.lb-frame {
			padding: 6px;
		}
		.lb-frame img {
			max-width: 78vw;
			max-height: 66vh;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lb-backdrop,
		.lb-sheet {
			animation: none;
		}
	}
</style>

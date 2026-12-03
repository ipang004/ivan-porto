<script lang="ts">
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { tilt } from '$lib/actions/tilt';
	import type { Credential } from '$lib/types/portfolio';

	let {
		credentials,
		onOpenImage
	}: {
		credentials: Credential[];
		onOpenImage: (item: Credential) => void;
	} = $props();

	let flippedMap = $state<Record<number, boolean>>({});

	function toggleFlip(index: number) {
		flippedMap[index] = !flippedMap[index];
	}

	function getMonogram(issuer: string): string {
		return issuer
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0]?.toUpperCase() ?? '')
			.join('');
	}

	function formatBadgeId(index: number, item: Credential): string {
		const prefix = item.category.slice(0, 3).toUpperCase();
		return `${prefix}-${item.date}-${String(index + 1).padStart(2, '0')}`;
	}
</script>

<section id="credentials" class="cred-sec">
	<div class="ag-container">
		<SectionHeader
			index="04"
			label="Credentials"
			title={['Verified', 'badges.']}
			meta="{credentials.length} ISSUED"
		/>

		<div class="cred-grid">
			{#each credentials as item, i (item.title)}
				{@const isFlipped = Boolean(flippedMap[i])}
				<div
					class="badge-slot"
					style:--tilt-base="{i % 2 === 0 ? -1.5 : 1.5}deg"
					use:reveal={{ delay: i * 70 }}
				>
					<div class="badge-tilt" use:tilt={{ maxDeg: 7 }}>
						<button
							type="button"
							class="badge-btn"
							class:flipped={isFlipped}
							aria-pressed={isFlipped}
							aria-label="{item.title} by {item.issuer}. {isFlipped ? 'Showing details.' : 'Showing badge front.'} Activate to flip."
							onclick={() => toggleFlip(i)}
							data-cursor="link"
						>
							<span class="badge-tab" aria-hidden="true"></span>

							<span class="badge-flipper">
								<!-- Front Face -->
								<span class="badge-face badge-front">
									<span class="badge-panel">
										<span class="badge-top">
											<span class="monogram">{getMonogram(item.issuer)}</span>
											<span class="cat-pill mono-label">{item.category}</span>
										</span>

										<span class="badge-body">
											<span class="badge-year mono-label">{item.date}</span>
											<span class="badge-title">{item.title}</span>
											<span class="badge-issuer">{item.issuer}</span>
										</span>

										<span class="badge-bottom">
											<span class="badge-id mono-label">ID // {formatBadgeId(i, item)}</span>
											<span class="badge-barcode barcode-strip" aria-hidden="true"></span>
											<span class="badge-hint mono-label">CLICK TO INSPECT</span>
										</span>
									</span>
									<span class="badge-sheen" aria-hidden="true"></span>
								</span>

								<!-- Back Face -->
								<span class="badge-face badge-back">
									<span class="back-top">
										<span class="mono-label back-eyebrow">CREDENTIAL RECORD</span>
										<span class="mono-label back-id">{formatBadgeId(i, item)}</span>
									</span>

									<span class="back-title">{item.issuer}</span>
									<span class="back-date mono-label">ISSUED {item.date}</span>

									<span class="back-desc">
										{item.description ?? 'Verified official credential record.'}
									</span>

									<span class="back-barcode barcode-strip-lime" aria-hidden="true"></span>
									<span class="back-foot mono-label">CLICK TO FLIP FRONT</span>
								</span>
							</span>
						</button>
					</div>

					<div class="badge-actions">
						<button
							type="button"
							class="cert-btn mono-label"
							onclick={() => onOpenImage(item)}
							data-cursor="link"
						>
							View Certificate &#8599;
						</button>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.cred-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper);
		border-top: 1px solid var(--line);
	}
	.cred-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(24px, 3vw, 40px);
		align-items: start;
	}
	.badge-slot {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		padding-top: 18px;
		transform: rotate(var(--tilt-base, 0deg));
		transition: transform 0.4s var(--ease-enter);
	}
	.badge-slot:hover {
		transform: rotate(0deg);
	}
	.badge-tilt {
		width: 100%;
		max-width: 340px;
		transition: transform 0.2s ease-out;
		will-change: transform;
	}
	.badge-btn {
		position: relative;
		display: block;
		width: 100%;
		height: 410px;
		padding: 0;
		border: 0;
		background: transparent;
		text-align: left;
		perspective: 1000px;
		cursor: pointer;
		border-radius: 20px;
	}
	.badge-tab {
		position: absolute;
		left: 50%;
		top: -16px;
		width: 72px;
		height: 26px;
		margin-left: -36px;
		background: #141418;
		border-radius: 10px 10px 0 0;
		z-index: 2;
	}
	.badge-tab::after {
		content: '';
		position: absolute;
		left: 14px;
		right: 14px;
		top: 7px;
		height: 7px;
		border-radius: 5px;
		background: var(--paper);
	}
	.badge-flipper {
		position: absolute;
		inset: 0;
		display: block;
		transform-style: preserve-3d;
		transition: transform 0.85s var(--ease-flip);
	}
	.badge-btn.flipped .badge-flipper {
		transform: rotateY(180deg);
	}
	.badge-face {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		background: #141418;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		box-shadow: 0 32px 54px -26px rgba(10, 5, 60, 0.42);
	}
	.badge-front {
		padding: 12px;
		display: block;
	}
	.badge-panel {
		height: 100%;
		background: #e9e9ed;
		border-radius: 11px;
		padding: 18px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		color: var(--ink);
	}
	.badge-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.monogram {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		background: var(--ink);
		color: var(--lime);
		display: grid;
		place-items: center;
		font-weight: 700;
		font-size: 16px;
		letter-spacing: -0.02em;
	}
	.cat-pill {
		padding: 4px 10px;
		border-radius: 9999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 10px;
	}
	.badge-body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-block: 14px;
	}
	.badge-year {
		color: var(--muted);
		font-size: 11px;
	}
	.badge-title {
		font-size: 18px;
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.02em;
		color: var(--ink);
	}
	.badge-issuer {
		font-size: 14px;
		color: var(--muted);
		font-weight: 500;
	}
	.badge-bottom {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.badge-id {
		font-size: 10px;
		color: #666670;
	}
	.badge-barcode {
		width: 100%;
		height: 22px;
		border-radius: 2px;
	}
	.badge-hint {
		font-size: 9px;
		color: var(--muted);
		text-align: center;
		letter-spacing: 0.1em;
	}
	.badge-sheen {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		pointer-events: none;
		mix-blend-mode: soft-light;
		background: linear-gradient(
			115deg,
			transparent 28%,
			rgba(255, 255, 255, 0.85) 46%,
			rgba(160, 140, 255, 0.45) 52%,
			transparent 68%
		);
		background-size: 260% 100%;
		background-position: var(--sheen-x, 50%) 0;
	}
	.badge-back {
		transform: rotateY(180deg);
		padding: 24px 22px;
		color: var(--paper);
		display: flex;
		flex-direction: column;
	}
	.back-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
	}
	.back-eyebrow {
		font-size: 10px;
		color: rgba(239, 236, 228, 0.56);
		letter-spacing: 0.14em;
	}
	.back-id {
		font-size: 10px;
		color: var(--lime);
	}
	.back-title {
		margin-top: 12px;
		font-size: 19px;
		font-weight: 600;
		letter-spacing: -0.02em;
		color: #ffffff;
	}
	.back-date {
		margin-top: 4px;
		font-size: 10px;
		color: rgba(239, 236, 228, 0.6);
	}
	.back-desc {
		margin-top: 16px;
		font-size: 13px;
		line-height: 1.6;
		color: rgba(239, 236, 228, 0.84);
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 6;
		line-clamp: 6;
		-webkit-box-orient: vertical;
	}
	.back-barcode {
		margin-top: auto;
		width: 100%;
		height: 28px;
		border-radius: 2px;
	}
	.back-foot {
		margin-top: 10px;
		font-size: 9px;
		color: rgba(239, 236, 228, 0.55);
		text-align: center;
		letter-spacing: 0.1em;
	}
	.badge-actions {
		display: flex;
		justify-content: center;
	}
	.cert-btn {
		padding: 8px 16px;
		border-radius: 9999px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.65);
		color: var(--ink);
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			color 0.25s ease,
			border-color 0.25s ease;
	}
	.cert-btn:hover {
		background: var(--ink);
		color: var(--lime);
		border-color: var(--ink);
	}

	@media (max-width: 1024px) {
		.cred-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 768px) {
		.cred-grid {
			display: flex;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			gap: 18px;
			padding-bottom: 12px;
			-webkit-overflow-scrolling: touch;
		}
		.badge-slot {
			flex: 0 0 84%;
			scroll-snap-align: center;
			transform: none;
		}
	}
</style>

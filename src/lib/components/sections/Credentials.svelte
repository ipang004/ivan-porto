<script lang="ts">
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { tilt } from '$lib/actions/tilt';
	import { magnetic } from '$lib/actions/magnetic';
	import type { Credential } from '$lib/types/portfolio';

	let {
		credentials,
		onOpenImage
	}: {
		credentials: Credential[];
		onOpenImage: (item: Credential) => void;
	} = $props();

	let activeIndex = $state(0);
	let flippedMap = $state<Record<number, boolean>>({});

	const activeCredential = $derived(credentials[activeIndex] ?? credentials[0] ?? null);

	function selectAndFlip(index: number) {
		activeIndex = index;
		flippedMap[index] = !flippedMap[index];
	}

	function selectOnly(index: number) {
		activeIndex = index;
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

	function categoryColors(category: Credential['category']): { bg: string; fg: string } {
		if (category === 'award') return { bg: '#4f3cf0', fg: '#ffffff' };
		if (category === 'pkl') return { bg: '#d7ff3f', fg: '#111114' };
		return { bg: '#111114', fg: '#ffffff' };
	}
</script>

<section id="credentials" class="cred-sec">
	<div class="ag-container">
		<SectionHeader
			index="04"
			label="Credentials"
			title={['Clearance', 'archive.']}
			meta="{String(credentials.length).padStart(2, '0')} VERIFIED PASSES"
		/>

		<div class="cred-stage">
			<!-- Left / Main: Physical Hanging Badge Rail -->
			<div class="rail-board" use:reveal>
				<div class="rail-bar" aria-hidden="true">
					<div class="rail-bar-left">
						<span class="rail-led"></span>
						<span class="mono-label rail-code">RACK_04 // PHYSICAL ACCESS PASSES</span>
					</div>
					<span class="mono-label rail-count">
						{String(activeIndex + 1).padStart(2, '0')} / {String(credentials.length).padStart(2, '0')} SELECTED
					</span>
				</div>

				<div class="rail-hooks">
					{#each credentials as item, i (item.title)}
						{@const isFlipped = Boolean(flippedMap[i])}
						{@const isSelected = activeIndex === i}
						{@const catColor = categoryColors(item.category)}

						<div
							class="hanger"
							class:is-selected={isSelected}
							style:--sway-rest="{i % 2 === 0 ? -1.4 : 1.4}deg"
						>
							<!-- Steel rail clamp + short strap -->
							<div class="clamp-assembly" aria-hidden="true">
								<span class="rail-clamp"></span>
								<span class="short-strap"></span>
								<svg class="metal-clip" viewBox="0 0 24 38">
									<rect x="6" y="0" width="12" height="12" rx="3" fill="#7d8494" />
									<circle cx="12" cy="19" r="6.5" fill="none" stroke="#c8cdd8" stroke-width="2.6" />
									<rect x="8.5" y="23" width="7" height="15" rx="2.5" fill="#9ea5b4" />
								</svg>
							</div>

							<!-- 3D Tilt + Flip Badge -->
							<div class="badge-tilt" use:tilt={{ maxDeg: 6 }}>
								<button
									type="button"
									class="pass-btn"
									class:flipped={isFlipped}
									class:selected={isSelected}
									aria-pressed={isFlipped}
									aria-label="{item.title} by {item.issuer}. {isFlipped ? 'Showing badge back.' : 'Showing badge front.'} Activate to flip."
									onclick={() => selectAndFlip(i)}
									onpointerenter={() => selectOnly(i)}
									onfocus={() => selectOnly(i)}
									data-cursor="link"
								>
									<span class="pass-slot-tab" aria-hidden="true"></span>

									<span class="pass-flipper">
										<!-- FRONT FACE -->
										<span class="pass-face pass-front">
											<span class="pass-panel">
												<span class="pass-head">
													<span class="pass-mono-group">
														<span class="monogram">{getMonogram(item.issuer)}</span>
														<span class="pass-meta-stack">
															<span class="mono-label pass-serial">{formatBadgeId(i, item)}</span>
															<span class="mono-label pass-yr">ISSUED {item.date}</span>
														</span>
													</span>
													<span
														class="cat-sticker mono-label"
														style:background-color={catColor.bg}
														style:color={catColor.fg}
													>
														{item.category}
													</span>
												</span>

												<!-- Embedded certificate preview window -->
												<span class="pass-preview">
													<img
														src={item.image}
														alt="{item.title} preview"
														width="320"
														height="180"
														loading="lazy"
														decoding="async"
													/>
													<span class="verified-stamp mono-label" aria-hidden="true">
														VERIFIED &#10003;
													</span>
												</span>

												<span class="pass-info">
													<span class="pass-title">{item.title}</span>
													<span class="pass-issuer">{item.issuer}</span>
												</span>

												<span class="pass-foot">
													<span class="pass-barcode barcode-strip" aria-hidden="true"></span>
													<span class="pass-foot-row mono-label">
														<span>TAP / ENTER TO FLIP</span>
														<span>PASS #{String(i + 1).padStart(2, '0')}</span>
													</span>
												</span>
											</span>
											<span class="holo-sheen" aria-hidden="true"></span>
										</span>

										<!-- BACK FACE (with magnetic stripe) -->
										<span class="pass-face pass-back">
											<span class="mag-stripe" aria-hidden="true"></span>

											<span class="back-body">
												<span class="back-head mono-label">
													<span>CLEARANCE DOSSIER</span>
													<span class="text-[var(--lime)]">{formatBadgeId(i, item)}</span>
												</span>

												<span class="back-issuer">{item.issuer}</span>
												<span class="back-period mono-label">
													CATEGORY: {item.category.toUpperCase()} &middot; {item.date}
												</span>

												<span class="back-desc">
													{item.description ?? 'Verified official credential record.'}
												</span>

												<span class="back-bottom">
													<span class="back-barcode barcode-strip-lime" aria-hidden="true"></span>
													<span class="back-hint mono-label">CLICK TO FLIP FRONT</span>
												</span>
											</span>
										</span>
									</span>
								</button>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Right: Synced Live Verification Dossier -->
			{#if activeCredential}
				<aside class="dossier" use:reveal={{ delay: 120 }} aria-label="Selected credential dossier">
					<span class="reg-mark tl" aria-hidden="true">+</span>
					<span class="reg-mark tr" aria-hidden="true">+</span>
					<span class="reg-mark bl" aria-hidden="true">+</span>
					<span class="reg-mark br" aria-hidden="true">+</span>

					<div class="dossier-top">
						<span class="mono-label dossier-eyebrow">INSPECTION TERMINAL</span>
						<div class="dossier-tabs" role="tablist" aria-label="Select credential">
							{#each credentials as cred, idx (cred.title)}
								<button
									type="button"
									role="tab"
									aria-selected={activeIndex === idx}
									class="tab-pill mono-label"
									class:active={activeIndex === idx}
									onclick={() => selectOnly(idx)}
									data-cursor="link"
								>
									0{idx + 1}
								</button>
							{/each}
						</div>
					</div>

					<button
						type="button"
						class="dossier-thumb-btn"
						onclick={() => onOpenImage(activeCredential)}
						aria-label="Open full certificate for {activeCredential.title}"
						data-cursor="view"
					>
						<span class="dossier-tape" aria-hidden="true"></span>
						<img
							src={activeCredential.image}
							alt={activeCredential.title}
							width="560"
							height="340"
							loading="lazy"
							decoding="async"
						/>
						<span class="zoom-chip mono-label">INSPECT FULL &#8599;</span>
					</button>

					<div class="dossier-content">
						<div class="dossier-meta-grid">
							<div class="meta-cell">
								<span class="mono-label meta-k">RECORD ID</span>
								<span class="meta-v font-mono">{formatBadgeId(activeIndex, activeCredential)}</span>
							</div>
							<div class="meta-cell">
								<span class="mono-label meta-k">ISSUED</span>
								<span class="meta-v font-mono">{activeCredential.date}</span>
							</div>
							<div class="meta-cell meta-wide">
								<span class="mono-label meta-k">ISSUER</span>
								<span class="meta-v">{activeCredential.issuer}</span>
							</div>
						</div>

						<h3 class="dossier-title">{activeCredential.title}</h3>
						<p class="dossier-desc">
							{activeCredential.description ?? 'Verified official credential record.'}
						</p>
					</div>

					<div class="dossier-actions">
						<button
							type="button"
							class="action-primary"
							use:magnetic
							onclick={() => onOpenImage(activeCredential)}
							data-cursor="link"
						>
							<span>Open Certificate</span>
							<span class="arr-dot" aria-hidden="true">&#8599;</span>
						</button>

						<button
							type="button"
							class="action-secondary mono-label"
							onclick={() => selectAndFlip(activeIndex)}
							data-cursor="link"
						>
							&#8635; {flippedMap[activeIndex] ? 'Flip Front' : 'Flip Pass'}
						</button>
					</div>
				</aside>
			{/if}
		</div>
	</div>
</section>

<style>
	.cred-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper);
		border-top: 1px solid var(--line);
	}

	.cred-stage {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.85fr);
		gap: clamp(24px, 3.5vw, 44px);
		align-items: start;
	}

	/* ---------- LEFT: PHYSICAL HANGING BADGE RAIL ---------- */
	.rail-board {
		background: var(--paper-alt);
		border: 1px solid var(--line);
		border-radius: 24px;
		overflow: hidden;
		background-image: radial-gradient(rgba(17, 17, 20, 0.08) 1px, transparent 1px);
		background-size: 20px 20px;
	}

	.rail-bar {
		background: #141418;
		color: var(--paper);
		padding: 16px 24px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		border-bottom: 3px solid #2b2b34;
	}

	.rail-bar-left {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.rail-led {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--lime);
		box-shadow: 0 0 10px rgba(215, 255, 63, 0.8);
	}

	.rail-code {
		color: rgba(239, 236, 228, 0.85);
		font-size: 11px;
	}

	.rail-count {
		color: var(--lime);
		font-size: 11px;
	}

	.rail-hooks {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(18px, 2.5vw, 32px);
		padding: 0 clamp(18px, 3vw, 36px) clamp(32px, 4vw, 44px);
		align-items: start;
	}

	.hanger {
		display: flex;
		flex-direction: column;
		align-items: center;
		transform-origin: top center;
		transform: rotate(var(--sway-rest, 0deg));
		transition: transform 0.55s cubic-bezier(0.2, 0.9, 0.2, 1);
	}

	.hanger:hover,
	.hanger.is-selected {
		transform: rotate(0deg);
	}

	.clamp-assembly {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: -14px;
		position: relative;
		z-index: 4;
		pointer-events: none;
	}

	.rail-clamp {
		width: 34px;
		height: 10px;
		background: #272730;
		border-radius: 0 0 6px 6px;
		box-shadow: 0 3px 6px rgba(0, 0, 0, 0.25);
	}

	.short-strap {
		width: 14px;
		height: 28px;
		background: linear-gradient(90deg, #101016, #252530 45%, #101016);
		box-shadow: 0 6px 12px rgba(10, 5, 60, 0.25);
	}

	.metal-clip {
		width: 24px;
		height: 38px;
		margin-top: -3px;
	}

	.badge-tilt {
		width: 100%;
		max-width: 320px;
		transition: transform 0.2s ease-out;
		will-change: transform;
	}

	.pass-btn {
		position: relative;
		display: block;
		width: 100%;
		height: 446px;
		padding: 0;
		border: 0;
		background: transparent;
		text-align: left;
		perspective: 1100px;
		cursor: pointer;
		border-radius: 20px;
	}

	.pass-slot-tab {
		position: absolute;
		left: 50%;
		top: -15px;
		width: 74px;
		height: 26px;
		margin-left: -37px;
		background: #141418;
		border-radius: 10px 10px 0 0;
		z-index: 2;
	}

	.pass-slot-tab::after {
		content: '';
		position: absolute;
		left: 14px;
		right: 14px;
		top: 7px;
		height: 7px;
		border-radius: 5px;
		background: var(--paper-alt);
	}

	.pass-flipper {
		position: absolute;
		inset: 0;
		display: block;
		transform-style: preserve-3d;
		transition: transform 0.85s var(--ease-flip);
	}

	.pass-btn.flipped .pass-flipper {
		transform: rotateY(180deg);
	}

	.pass-face {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		background: #141418;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		box-shadow: 0 34px 54px -26px rgba(10, 5, 60, 0.48);
		transition: box-shadow 0.35s ease;
	}

	.pass-btn.selected .pass-face {
		box-shadow:
			0 0 0 2px var(--accent),
			0 38px 60px -24px rgba(79, 60, 240, 0.34);
	}

	.pass-front {
		padding: 11px;
		display: block;
	}

	.pass-panel {
		height: 100%;
		background: #ececf0;
		border-radius: 12px;
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		color: var(--ink);
	}

	.pass-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.pass-mono-group {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.monogram {
		width: 38px;
		height: 38px;
		border-radius: 10px;
		background: var(--ink);
		color: var(--lime);
		display: grid;
		place-items: center;
		font-weight: 700;
		font-size: 14px;
		flex-shrink: 0;
	}

	.pass-meta-stack {
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.pass-serial {
		font-size: 10px;
		color: var(--ink);
	}

	.pass-yr {
		font-size: 9px;
		color: var(--muted);
	}

	.cat-sticker {
		padding: 4px 10px;
		border-radius: 9999px;
		border: 2px solid #ffffff;
		font-size: 10px;
		box-shadow: 0 4px 10px -4px rgba(0, 0, 0, 0.3);
	}

	.pass-preview {
		position: relative;
		display: block;
		width: 100%;
		height: 146px;
		border-radius: 9px;
		overflow: hidden;
		background: #141418;
		border: 1px solid rgba(17, 17, 20, 0.14);
	}

	.pass-preview img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.verified-stamp {
		position: absolute;
		right: 8px;
		bottom: 8px;
		background: rgba(17, 17, 20, 0.86);
		color: var(--lime);
		padding: 3px 8px;
		border-radius: 9999px;
		font-size: 9px;
		letter-spacing: 0.08em;
	}

	.pass-info {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.pass-title {
		font-size: 15px;
		font-weight: 700;
		line-height: 1.28;
		letter-spacing: -0.02em;
		color: var(--ink);
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.pass-issuer {
		font-size: 12px;
		font-weight: 500;
		color: var(--muted);
	}

	.pass-foot {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.pass-barcode {
		width: 100%;
		height: 20px;
		border-radius: 2px;
	}

	.pass-foot-row {
		display: flex;
		justify-content: space-between;
		font-size: 9px;
		color: var(--muted);
		letter-spacing: 0.06em;
	}

	.holo-sheen {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		pointer-events: none;
		mix-blend-mode: soft-light;
		background: linear-gradient(
			115deg,
			transparent 24%,
			rgba(215, 255, 63, 0.5) 42%,
			rgba(255, 255, 255, 0.9) 48%,
			rgba(79, 60, 240, 0.55) 56%,
			transparent 72%
		);
		background-size: 260% 100%;
		background-position: var(--sheen-x, 50%) 0;
	}

	/* BACK FACE */
	.pass-back {
		transform: rotateY(180deg);
		overflow: hidden;
		display: flex;
		flex-direction: column;
		color: var(--paper);
	}

	.mag-stripe {
		margin-top: 22px;
		height: 36px;
		width: 100%;
		background: linear-gradient(180deg, #070709, #22222c 50%, #09090d);
		border-top: 1px solid rgba(255, 255, 255, 0.08);
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
	}

	.back-body {
		padding: 18px 20px 20px;
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.back-head {
		display: flex;
		justify-content: space-between;
		font-size: 10px;
		color: rgba(239, 236, 228, 0.55);
	}

	.back-issuer {
		margin-top: 12px;
		font-size: 18px;
		font-weight: 600;
		letter-spacing: -0.02em;
		color: #ffffff;
	}

	.back-period {
		margin-top: 4px;
		font-size: 10px;
		color: rgba(239, 236, 228, 0.62);
	}

	.back-desc {
		margin-top: 14px;
		font-size: 12.5px;
		line-height: 1.6;
		color: rgba(239, 236, 228, 0.84);
		display: -webkit-box;
		-webkit-line-clamp: 6;
		line-clamp: 6;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.back-bottom {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.back-barcode {
		width: 100%;
		height: 26px;
		border-radius: 2px;
	}

	.back-hint {
		font-size: 9px;
		color: rgba(239, 236, 228, 0.55);
		text-align: center;
		letter-spacing: 0.1em;
	}

	/* ---------- RIGHT: LIVE VERIFICATION DOSSIER ---------- */
	.dossier {
		position: relative;
		background: var(--paper-alt);
		border: 1px solid var(--line);
		border-radius: 24px;
		padding: 26px;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.reg-mark {
		position: absolute;
		font-family: var(--font-mono);
		font-size: 12px;
		color: rgba(17, 17, 20, 0.28);
		pointer-events: none;
		user-select: none;
	}
	.reg-mark.tl {
		top: 10px;
		left: 12px;
	}
	.reg-mark.tr {
		top: 10px;
		right: 12px;
	}
	.reg-mark.bl {
		bottom: 8px;
		left: 12px;
	}
	.reg-mark.br {
		bottom: 8px;
		right: 12px;
	}

	.dossier-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 14px;
		border-bottom: 1px solid var(--line);
	}

	.dossier-eyebrow {
		color: var(--muted);
		font-size: 11px;
	}

	.dossier-tabs {
		display: flex;
		gap: 6px;
	}

	.tab-pill {
		width: 34px;
		height: 30px;
		border-radius: 9999px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.55);
		color: var(--ink);
		cursor: pointer;
		font-size: 11px;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}

	.tab-pill.active,
	.tab-pill:hover {
		background: var(--ink);
		color: var(--lime);
		border-color: var(--ink);
	}

	.dossier-thumb-btn {
		position: relative;
		display: block;
		width: 100%;
		padding: 10px;
		border-radius: 16px;
		border: 1px solid var(--line);
		background: #ffffff;
		cursor: pointer;
		overflow: visible;
		box-shadow: 0 18px 34px -20px rgba(17, 17, 20, 0.28);
		transition: transform 0.35s var(--ease-enter);
	}

	.dossier-thumb-btn:hover {
		transform: translateY(-2px);
	}

	.dossier-tape {
		position: absolute;
		top: -10px;
		left: 50%;
		width: 72px;
		height: 20px;
		margin-left: -36px;
		background: rgba(215, 255, 63, 0.82);
		border: 1px solid rgba(17, 17, 20, 0.14);
		transform: rotate(-1.5deg);
		z-index: 2;
	}

	.dossier-thumb-btn img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border-radius: 9px;
	}

	.zoom-chip {
		position: absolute;
		right: 18px;
		bottom: 18px;
		padding: 5px 11px;
		border-radius: 9999px;
		background: rgba(20, 20, 24, 0.88);
		color: var(--lime);
		font-size: 10px;
	}

	.dossier-content {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.dossier-meta-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		padding: 12px 14px;
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.55);
		border: 1px solid var(--line);
	}

	.meta-cell {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.meta-wide {
		grid-column: 1 / -1;
		padding-top: 8px;
		border-top: 1px solid var(--line);
	}

	.meta-k {
		font-size: 9.5px;
		color: var(--muted);
	}

	.meta-v {
		font-size: 13px;
		font-weight: 600;
		color: var(--ink);
	}

	.dossier-title {
		margin: 0;
		font-size: 20px;
		font-weight: 700;
		line-height: 1.28;
		letter-spacing: -0.025em;
		color: var(--ink);
	}

	.dossier-desc {
		margin: 0;
		font-size: 14px;
		line-height: 1.65;
		color: var(--muted);
	}

	.dossier-actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 12px;
		padding-top: 6px;
	}

	.action-primary {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		padding: 6px 6px 6px 20px;
		border-radius: 9999px;
		border: 0;
		background: var(--ink);
		color: #ffffff;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: transform 0.3s var(--ease-enter);
	}

	.arr-dot {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: var(--lime);
		color: var(--ink);
		display: grid;
		place-items: center;
		font-size: 16px;
		transition: transform 0.35s var(--ease-enter);
	}

	.action-primary:hover .arr-dot {
		transform: rotate(45deg);
	}

	.action-secondary {
		padding: 10px 16px;
		border-radius: 9999px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.7);
		color: var(--ink);
		font-size: 11px;
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			border-color 0.25s ease;
	}

	.action-secondary:hover {
		background: var(--lime);
		border-color: var(--ink);
	}

	@media (max-width: 1100px) {
		.cred-stage {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 720px) {
		.rail-hooks {
			display: flex;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			gap: 18px;
			padding: 0 20px 28px;
			-webkit-overflow-scrolling: touch;
		}
		.hanger {
			flex: 0 0 84%;
			scroll-snap-align: center;
			transform: none;
		}
		.rail-bar {
			padding: 14px 16px;
		}
		.rail-code {
			font-size: 10px;
		}
	}
</style>

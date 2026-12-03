<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import type { Profile } from '$lib/types/portfolio';

	let {
		profile,
		projectCount,
		stackCount,
		credentialCount
	}: {
		profile: Profile;
		projectCount: number;
		stackCount: number;
		credentialCount: number;
	} = $props();

	let sectionEl = $state<HTMLElement | null>(null);
	let statementEl = $state<HTMLParagraphElement | null>(null);
	let progress = $state(1);
	let photoFailed = $state(false);

	const city = $derived(profile.location.split(',')[0]?.trim() || profile.location);
	const statusDisplay = $derived(
		profile.status === 'work_in_company' ? 'PT Yapindo Jaya Abadi' : 'Open to opportunities'
	);

	interface StatementToken {
		text: string;
		highlight: boolean;
	}

	const tokens = $derived.by<StatementToken[]>(() => {
		const raw = `I'm ${profile.name}, a ${profile.role} based in ${city}. I build production web platforms with ${profile.focus}, turning complex publishing and education workflows into fast, clear interfaces people enjoy using.`;
		const highlights = new Set([
			profile.name,
			'production',
			'SvelteKit',
			'TypeScript',
			'fast,',
			'clear',
			'interfaces'
		]);
		return raw.split(' ').map((word) => ({
			text: word,
			highlight:
				highlights.has(word) ||
				highlights.has(word.replace(/[.,]/g, '')) ||
				profile.focus.split(/\s+/).some((f) => f.length > 2 && word.includes(f))
		}));
	});

	const facts = $derived([
		{ label: 'LOCATION', value: profile.location },
		{ label: 'ROLE', value: profile.role },
		{ label: 'PRIMARY FOCUS', value: profile.focus },
		{ label: 'CURRENTLY', value: statusDisplay },
		{ label: 'SHIPPED PLATFORMS', value: `${String(projectCount).padStart(2, '0')} Live` },
		{ label: 'CORE TOOLKIT', value: `${stackCount} Technologies` },
		{ label: 'CREDENTIALS', value: `${String(credentialCount).padStart(2, '0')} Verified` }
	]);

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || !statementEl) {
			progress = 1;
			return;
		}

		progress = 0;
		let rafId = 0;
		let inView = false;

		function updateProgress() {
			rafId = 0;
			if (!statementEl) return;
			const rect = statementEl.getBoundingClientRect();
			const vh = window.innerHeight || 1;
			const start = vh * 0.85;
			const end = vh * 0.22;
			const raw = (start - rect.top) / (start - end + rect.height * 0.45);
			progress = Math.max(0, Math.min(1, raw));
		}

		function schedule() {
			if (!rafId && inView) {
				rafId = requestAnimationFrame(updateProgress);
			}
		}

		const observer = new IntersectionObserver(
			(entries) => {
				inView = entries[0]?.isIntersecting ?? false;
				if (inView) schedule();
			},
			{ rootMargin: '120px 0px' }
		);
		if (sectionEl) observer.observe(sectionEl);

		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		updateProgress();

		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (rafId) cancelAnimationFrame(rafId);
		};
	});

	function wordOpacity(index: number, total: number, p: number): number {
		if (total <= 0) return 1;
		const start = (index / total) * 0.82;
		const span = 0.18;
		const t = Math.max(0, Math.min(1, (p - start) / span));
		return 0.15 + 0.85 * t;
	}
</script>

<section id="about" bind:this={sectionEl} class="about-sec">
	<div class="ag-container">
		<SectionHeader index="01" label="About" title={['Built for', 'production.']} meta={profile.location} />

		<div class="about-grid">
			<div class="statement-col">
				<p bind:this={statementEl} class="statement">
					{#each tokens as token, i (i)}
						<span
							class="st-word"
							style:opacity={wordOpacity(i, tokens.length, progress)}
						>
							{#if token.highlight}
								<mark class="st-mark">{token.text}</mark>
							{:else}
								{token.text}
							{/if}
						</span>
					{/each}
				</p>

				<div class="photo-row" use:reveal={{ delay: 120 }}>
					<figure class="taped-photo">
						<span class="tape" aria-hidden="true"></span>
						{#if !photoFailed}
							<img
								src="/photos/ivan-portrait.jpg"
								alt="{profile.name} portrait"
								width="320"
								height="380"
								loading="lazy"
								decoding="async"
								onerror={() => (photoFailed = true)}
							/>
						{:else}
							<div class="photo-fallback">{profile.name}</div>
						{/if}
						<figcaption class="mono-label photo-cap">
							<span>ID // {profile.name.toUpperCase()}</span>
							<span>{city.toUpperCase()}</span>
						</figcaption>
					</figure>

					<p class="about-note">
						Focused on maintainable frontend architecture, accessible UI interactions, and fast
						static-first delivery across academic, government, and corporate platforms.
					</p>
				</div>
			</div>

			<aside class="facts-card" use:reveal={{ delay: 160 }} aria-label="Quick facts">
				<div class="facts-head">
					<span class="mono-label facts-eyebrow">PERSONNEL FILE</span>
					<span class="facts-pill mono-label">VERIFIED</span>
				</div>

				<dl class="facts-list">
					{#each facts as fact (fact.label)}
						<div class="fact-row">
							<dt class="mono-label">{fact.label}</dt>
							<dd>{fact.value}</dd>
						</div>
					{/each}
				</dl>

				<div class="facts-foot">
					<div class="barcode-strip-lime facts-barcode" aria-hidden="true"></div>
					<div class="facts-foot-meta mono-label">
						<span>CLEARANCE LVL 01</span>
						<span>ACCESS GRANTED</span>
					</div>
				</div>
			</aside>
		</div>
	</div>
</section>

<style>
	.about-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper-alt);
		border-top: 1px solid var(--line);
	}
	.about-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.85fr);
		gap: clamp(32px, 5vw, 72px);
		align-items: start;
	}
	.statement {
		font-size: clamp(28px, 3.8vw, 54px);
		font-weight: 500;
		line-height: 1.18;
		letter-spacing: -0.03em;
		color: var(--ink);
		margin: 0;
	}
	.st-word {
		display: inline-block;
		margin-right: 0.26em;
		transition: opacity 0.12s linear;
	}
	.st-mark {
		background: var(--lime);
		color: var(--ink);
		padding: 0.02em 0.2em;
		border-radius: 0.2em;
	}
	.photo-row {
		margin-top: clamp(36px, 5vw, 56px);
		display: flex;
		align-items: flex-end;
		gap: clamp(24px, 3vw, 40px);
		flex-wrap: wrap;
	}
	.taped-photo {
		position: relative;
		width: 240px;
		background: #ffffff;
		padding: 10px 10px 14px;
		border-radius: 14px;
		border: 1px solid var(--line);
		box-shadow: 0 24px 44px -22px rgba(17, 17, 20, 0.25);
		transform: rotate(-2.5deg);
		transition: transform 0.45s var(--ease-enter);
		margin: 0;
	}
	.taped-photo:hover {
		transform: rotate(0deg);
	}
	.tape {
		position: absolute;
		top: -12px;
		left: 50%;
		width: 78px;
		height: 24px;
		margin-left: -39px;
		background: rgba(215, 255, 63, 0.78);
		border: 1px solid rgba(17, 17, 20, 0.14);
		transform: rotate(2deg);
		backdrop-filter: blur(2px);
	}
	.taped-photo img {
		display: block;
		width: 100%;
		height: 250px;
		object-fit: cover;
		object-position: top center;
		border-radius: 8px;
	}
	.photo-fallback {
		height: 250px;
		display: grid;
		place-items: center;
		background: var(--paper);
		border-radius: 8px;
		font-weight: 700;
	}
	.photo-cap {
		margin-top: 10px;
		display: flex;
		justify-content: space-between;
		font-size: 10px;
		color: var(--muted);
	}
	.about-note {
		max-width: 380px;
		font-size: 16px;
		line-height: 1.7;
		color: var(--muted);
		margin: 0;
	}
	.facts-card {
		background: #141418;
		color: var(--paper);
		border-radius: 20px;
		padding: 28px;
		box-shadow: 0 36px 60px -28px rgba(10, 5, 60, 0.35);
		display: flex;
		flex-direction: column;
	}
	.facts-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 18px;
		border-bottom: 1px solid rgba(239, 236, 228, 0.14);
	}
	.facts-eyebrow {
		color: rgba(239, 236, 228, 0.58);
		letter-spacing: 0.14em;
	}
	.facts-pill {
		background: var(--lime);
		color: var(--ink);
		padding: 4px 10px;
		border-radius: 9999px;
		font-size: 10px;
	}
	.facts-list {
		margin: 0;
		padding: 0;
	}
	.fact-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 16px;
		padding-block: 14px;
		border-bottom: 1px solid rgba(239, 236, 228, 0.1);
	}
	.fact-row dt {
		color: rgba(239, 236, 228, 0.56);
		font-size: 11px;
		flex-shrink: 0;
	}
	.fact-row dd {
		margin: 0;
		font-size: 14px;
		font-weight: 500;
		color: #ffffff;
		text-align: right;
	}
	.facts-foot {
		margin-top: 24px;
	}
	.facts-barcode {
		width: 100%;
		height: 30px;
		border-radius: 2px;
	}
	.facts-foot-meta {
		margin-top: 10px;
		display: flex;
		justify-content: space-between;
		font-size: 10px;
		color: var(--lime);
	}
	@media (max-width: 960px) {
		.about-grid {
			grid-template-columns: 1fr;
		}
	}
</style>

<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import type { Milestone, Profile, SocialLink, TechItem } from '$lib/types/portfolio';

	let {
		profile,
		projectCount,
		stackCount,
		credentialCount,
		coreStack = [],
		milestones = [],
		socialLinks = []
	}: {
		profile: Profile;
		projectCount: number;
		stackCount: number;
		credentialCount: number;
		coreStack?: TechItem[];
		milestones?: Milestone[];
		socialLinks?: SocialLink[];
	} = $props();

	type CardTab = 'overview' | 'timeline' | 'connect';

	let sectionEl = $state<HTMLElement | null>(null);
	let statementEl = $state<HTMLParagraphElement | null>(null);
	let progress = $state(1);
	let photoFailed = $state(false);
	let wibTime = $state('');
	let activeTab = $state<CardTab>('overview');
	let tabEls = $state<(HTMLButtonElement | null)[]>([]);
	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	const tabs: { id: CardTab; label: string }[] = [
		{ id: 'overview', label: 'Overview' },
		{ id: 'timeline', label: 'Timeline' },
		{ id: 'connect', label: 'Connect' }
	];

	const statusDisplay = $derived(
		profile.status === 'work_in_company' ? 'PT Yapindo Jaya Abadi' : 'Open to opportunities'
	);

	const featuredStack = $derived.by(() => {
		const preferred = new Set(['svelte', 'ts', 'tailwind', 'laravel', 'nodejs']);
		const picked = coreStack.filter((item) => preferred.has(item.slug));
		return (picked.length >= 4 ? picked : coreStack).slice(0, 5);
	});

	const remainingStackCount = $derived(Math.max(0, stackCount - featuredStack.length));
	const featuredStackText = $derived(featuredStack.map((item) => item.name).join(', '));

	const orderedMilestones = $derived([...milestones].reverse());

	const emailHref = $derived(socialLinks.find((l) => l.href.startsWith('mailto:'))?.href ?? '');
	const emailAddress = $derived(emailHref.replace(/^mailto:/i, ''));
	const otherLinks = $derived(socialLinks.filter((l) => !l.href.startsWith('mailto:')));

	function formatHandle(href: string): string {
		try {
			const path = new URL(href).pathname.replace(/^\/+|\/+$/g, '');
			return path.split('/').pop() ?? '';
		} catch {
			return '';
		}
	}

	function scrollToSection(id: string) {
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
	}

	async function copyEmail() {
		if (!emailAddress || typeof navigator === 'undefined' || !navigator.clipboard) return;
		try {
			await navigator.clipboard.writeText(emailAddress);
			copied = true;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copied = false;
			}, 2000);
		} catch {
			copied = false;
		}
	}

	function handleTabKeydown(e: KeyboardEvent, idx: number) {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
		e.preventDefault();
		const nextIdx =
			e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
		activeTab = tabs[nextIdx].id;
		tabEls[nextIdx]?.focus();
	}

	interface StatementToken {
		text: string;
		highlight: boolean;
	}

	const tokens = $derived.by<StatementToken[]>(() => {
		const raw = `I'm ${profile.name}, a ${profile.role} building web platforms for publishing, education, and internal teams — focusing on clear structure, steady performance, and interfaces that feel natural to use.`;
		const highlights = new Set(['platforms', 'clear', 'steady', 'natural']);
		return raw.split(' ').map((word) => ({
			text: word,
			highlight: highlights.has(word.replace(/[.,—]/g, ''))
		}));
	});

	onMount(() => {
		const timeFmt = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Jakarta',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		});
		const updateTime = () => {
			wibTime = `${timeFmt.format(new Date())} WIB`;
		};
		updateTime();
		const timeTimer = setInterval(updateTime, 15000);

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || !statementEl) {
			progress = 1;
			return () => clearInterval(timeTimer);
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
			clearInterval(timeTimer);
			if (copyTimer) clearTimeout(copyTimer);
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
		<SectionHeader index="01" label="About" title={['About', 'me.']} meta="Introduction" />

		<div class="about-grid">
			<div class="statement-col">
				<p bind:this={statementEl} class="statement">
					{#each tokens as token, i (i)}
						<span class="st-word" style:opacity={wordOpacity(i, tokens.length, progress)}>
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
							<span>{profile.name.toUpperCase()}</span>
							<span>{profile.role.toUpperCase()}</span>
						</figcaption>
					</figure>

					<p class="about-note">
						I care about readable codebases, responsive layouts, and shipping steady frontend
						features that hold up well as products grow.
					</p>
				</div>
			</div>

			<div class="dossier-stage" use:reveal={{ delay: 160 }}>
				<div class="dossier-backplate" aria-hidden="true"></div>

				<aside class="dossier-card" aria-label="Interactive profile card">
					<div class="dossier-bar">
						<span class="dossier-live mono-label">{wibTime || profile.location}</span>

						<div class="dossier-tabs" role="tablist" aria-label="Profile card views">
							{#each tabs as tab, idx (tab.id)}
								<button
									bind:this={tabEls[idx]}
									type="button"
									role="tab"
									id="about-tab-{tab.id}"
									aria-selected={activeTab === tab.id}
									aria-controls="about-tabpanel"
									tabindex={activeTab === tab.id ? 0 : -1}
									class="dossier-tab"
									class:active={activeTab === tab.id}
									onclick={() => (activeTab = tab.id)}
									onkeydown={(e) => handleTabKeydown(e, idx)}
									data-cursor="link"
								>
									{tab.label}
								</button>
							{/each}
						</div>
					</div>

					<div
						id="about-tabpanel"
						class="dossier-sheet"
						role="tabpanel"
						aria-labelledby="about-tab-{activeTab}"
					>
						{#key activeTab}
							<div class="sheet-body" in:fade={{ duration: 160 }}>
								{#if activeTab === 'overview'}
									<div class="sheet-top">
										<span class="work-eyebrow mono-label">
											CURRENTLY AT {statusDisplay.toUpperCase()}
										</span>

										<h3 class="sheet-role">{profile.role}</h3>
										<p class="sheet-summary">
											Day-to-day I work on web platforms for publishing and education—mostly with
											<mark class="inline-mark">{profile.focus}</mark>, aiming for layouts that feel
											fast, clear, and natural to use.
										</p>
									</div>

									<dl class="editorial-ledger">
										{#if featuredStackText}
											<div class="ledger-row">
												<dt class="mono-label">DAILY TOOLS</dt>
												<dd>
													<span>{featuredStackText}</span>
													{#if remainingStackCount > 0}
														<button
															type="button"
															class="inline-link"
															onclick={() => scrollToSection('stack')}
															data-cursor="link"
														>
															+{remainingStackCount} more &rarr;
														</button>
													{/if}
												</dd>
											</div>
										{/if}
										<div class="ledger-row">
											<dt class="mono-label">HIGHLIGHTS</dt>
											<dd>
												{projectCount} live platforms shipped, {credentialCount} certificates
											</dd>
										</div>
									</dl>

									<div class="sheet-actions">
										<button
											type="button"
											class="btn-primary"
											onclick={() => scrollToSection('projects')}
											data-cursor="link"
										>
											<span>Explore {projectCount} projects</span>
											<span class="btn-arrow" aria-hidden="true">&rarr;</span>
										</button>

										{#if emailAddress}
											<button
												type="button"
												class="btn-text"
												class:copied
												onclick={copyEmail}
												data-cursor="link"
											>
												{copied ? 'Copied to clipboard ✓' : 'Copy email'}
											</button>
										{/if}
									</div>
								{:else if activeTab === 'timeline'}
									<div class="sheet-top">
										<div class="sub-head">
											<span class="block-label mono-label">EXPERIENCE &amp; EDUCATION</span>
											<button
												type="button"
												class="inline-jump mono-label"
												onclick={() => scrollToSection('journey')}
												data-cursor="link"
											>
												FULL STORY &darr;
											</button>
										</div>

										<ol class="ledger-timeline">
											{#each orderedMilestones as item, i (item.title + item.period)}
												<li class="tl-entry" class:current={i === 0}>
													<span class="tl-period mono-label">{item.period}</span>
													<div class="tl-detail">
														<span class="tl-title">{item.title}</span>
														<span class="tl-place">{item.place} &mdash; {item.subtitle}</span>
													</div>
												</li>
											{/each}
										</ol>
									</div>

									<div class="sheet-actions">
										<button
											type="button"
											class="btn-primary"
											onclick={() => scrollToSection('journey')}
											data-cursor="link"
										>
											<span>See full journey</span>
											<span class="btn-arrow" aria-hidden="true">&darr;</span>
										</button>
									</div>
								{:else}
									<div class="sheet-top">
										<div class="sub-head">
											<span class="block-label mono-label">SAY HELLO</span>
											<span class="block-label mono-label">{profile.location.toUpperCase()}</span>
										</div>

										{#if emailAddress}
											<div class="email-block">
												<div class="email-info">
													<span class="block-label mono-label">EMAIL</span>
													<span class="email-val">{emailAddress}</span>
												</div>
												<div class="email-actions">
													<button
														type="button"
														class="btn-text"
														class:copied
														onclick={copyEmail}
														data-cursor="link"
													>
														{copied ? 'Copied ✓' : 'Copy'}
													</button>
													<!-- eslint-disable svelte/no-navigation-without-resolve -->
													<a href={emailHref} class="btn-text" data-cursor="link">
														Open mail &#8599;
													</a>
													<!-- eslint-enable svelte/no-navigation-without-resolve -->
												</div>
											</div>
										{/if}

										{#if otherLinks.length > 0}
											<div class="social-ledger">
												{#each otherLinks as link (link.label)}
													{@const handle = formatHandle(link.href)}
													<!-- eslint-disable svelte/no-navigation-without-resolve -->
													<a
														href={link.href}
														target={link.external ? '_blank' : undefined}
														rel={link.external ? 'noopener noreferrer' : undefined}
														class="social-row"
														data-cursor="link"
													>
														<span class="social-name">{link.label}</span>
														<span class="social-meta mono-label">
															{#if handle}
																<span>{handle}</span>
															{/if}
															<span class="social-arrow" aria-hidden="true">&#8599;</span>
														</span>
													</a>
													<!-- eslint-enable svelte/no-navigation-without-resolve -->
												{/each}
											</div>
										{/if}
									</div>

									<div class="sheet-actions">
										<button
											type="button"
											class="btn-primary"
											onclick={() => scrollToSection('contact')}
											data-cursor="link"
										>
											<span>Go to contact section</span>
											<span class="btn-arrow" aria-hidden="true">&darr;</span>
										</button>
									</div>
								{/if}
							</div>
						{/key}
					</div>
				</aside>
			</div>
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
		grid-template-columns: minmax(0, 1.28fr) minmax(340px, 0.92fr);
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
	.dossier-stage {
		position: relative;
		padding: 0 10px 12px 0;
	}
	.dossier-backplate {
		position: absolute;
		inset: 10px 0 0 10px;
		border-radius: 22px;
		background: var(--accent);
		border: 1.5px solid var(--ink);
		transform: rotate(-2deg);
		transition: transform 0.45s var(--ease-enter);
	}
	.dossier-card {
		position: relative;
		background: var(--ink);
		border-radius: 22px;
		padding: 8px;
		box-shadow: 0 28px 54px -26px rgba(17, 17, 20, 0.42);
		transition: transform 0.45s var(--ease-enter);
	}
	@media (hover: hover) and (pointer: fine) {
		.dossier-stage:hover .dossier-backplate {
			transform: rotate(-3.2deg) translate(3px, 4px);
		}
		.dossier-stage:hover .dossier-card {
			transform: translate3d(0, -4px, 0);
		}
	}
	.dossier-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 6px 12px 10px;
		flex-wrap: wrap;
	}
	.dossier-live {
		font-size: 11px;
		color: rgba(239, 236, 228, 0.65);
		font-variant-numeric: tabular-nums;
	}
	.dossier-tabs {
		display: inline-flex;
		align-items: center;
		gap: 16px;
	}
	.dossier-tab {
		appearance: none;
		border: 0;
		border-bottom: 2px solid transparent;
		background: transparent;
		color: rgba(239, 236, 228, 0.6);
		font-family: var(--font-sans);
		font-size: 12.5px;
		font-weight: 500;
		padding: 4px 0;
		cursor: pointer;
		transition:
			color 0.2s ease,
			border-color 0.2s ease;
	}
	.dossier-tab:hover {
		color: #ffffff;
	}
	.dossier-tab.active {
		color: #ffffff;
		border-bottom-color: var(--lime);
		font-weight: 600;
	}
	.dossier-sheet {
		background: #fbfaf6;
		color: var(--ink);
		border-radius: 15px;
		padding: 26px;
		min-height: 326px;
		display: flex;
		flex-direction: column;
	}
	.sheet-body {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 20px;
	}
	.sheet-top {
		display: flex;
		flex-direction: column;
	}
	.work-eyebrow {
		font-size: 10.5px;
		color: var(--accent);
		letter-spacing: 0.08em;
	}
	.sheet-role {
		margin: 10px 0 0;
		font-size: clamp(24px, 2.3vw, 29px);
		font-weight: 700;
		line-height: 1.15;
		letter-spacing: -0.03em;
		color: var(--ink);
	}
	.sheet-summary {
		margin: 10px 0 0;
		font-size: 15px;
		line-height: 1.65;
		color: var(--muted);
	}
	.inline-mark {
		background: rgba(215, 255, 63, 0.65);
		color: var(--ink);
		padding: 0.04em 0.28em;
		border-radius: 3px;
		font-weight: 600;
	}
	.editorial-ledger {
		margin: 0;
		padding: 0;
		border-top: 1px solid rgba(17, 17, 20, 0.1);
	}
	.ledger-row {
		display: grid;
		grid-template-columns: 104px minmax(0, 1fr);
		gap: 12px;
		align-items: baseline;
		padding-block: 11px;
		border-bottom: 1px solid rgba(17, 17, 20, 0.1);
	}
	.ledger-row dt {
		font-size: 10px;
		color: var(--muted);
		letter-spacing: 0.07em;
	}
	.ledger-row dd {
		margin: 0;
		font-size: 13.5px;
		line-height: 1.5;
		color: var(--ink);
		font-weight: 500;
	}
	.inline-link {
		appearance: none;
		border: 0;
		background: transparent;
		padding: 0;
		margin-left: 6px;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		color: var(--accent);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.inline-link:hover {
		color: var(--ink);
	}
	.block-label {
		font-size: 10px;
		color: var(--muted);
		letter-spacing: 0.08em;
	}
	.sheet-actions {
		padding-top: 6px;
		display: flex;
		align-items: center;
		gap: 18px;
		flex-wrap: wrap;
	}
	.btn-primary {
		appearance: none;
		border: 0;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 10px 16px;
		border-radius: 8px;
		background: var(--ink);
		color: #fbfaf6;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 0.22s ease,
			transform 0.25s var(--ease-enter);
	}
	.btn-arrow {
		display: inline-block;
		transition: transform 0.25s var(--ease-enter);
	}
	.btn-primary:hover {
		background: var(--accent);
	}
	.btn-primary:hover .btn-arrow {
		transform: translateX(2px);
	}
	.btn-text {
		appearance: none;
		border: 0;
		background: transparent;
		padding: 2px 0;
		font-family: inherit;
		font-size: 13.5px;
		font-weight: 600;
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: rgba(17, 17, 20, 0.28);
		text-underline-offset: 4px;
		cursor: pointer;
		transition:
			color 0.2s ease,
			text-decoration-color 0.2s ease;
	}
	.btn-text:hover,
	.btn-text.copied {
		color: var(--accent);
		text-decoration-color: var(--accent);
	}
	.sub-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.inline-jump {
		appearance: none;
		border: 0;
		background: transparent;
		padding: 0;
		font-size: 10px;
		color: var(--accent);
		cursor: pointer;
	}
	.inline-jump:hover {
		text-decoration: underline;
	}
	.ledger-timeline {
		list-style: none;
		margin: 14px 0 0;
		padding: 0;
		border-top: 1px solid rgba(17, 17, 20, 0.1);
	}
	.tl-entry {
		display: grid;
		grid-template-columns: 128px minmax(0, 1fr);
		gap: 12px;
		padding-block: 12px;
		border-bottom: 1px solid rgba(17, 17, 20, 0.1);
		align-items: baseline;
	}
	.tl-entry.current {
		border-left: 2px solid var(--accent);
		padding-left: 10px;
	}
	.tl-period {
		font-size: 10px;
		color: var(--muted);
		line-height: 1.4;
	}
	.tl-entry.current .tl-period {
		color: var(--accent);
	}
	.tl-detail {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.tl-title {
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
	}
	.tl-place {
		font-size: 12.5px;
		color: var(--muted);
		line-height: 1.45;
	}
	.email-block {
		margin-top: 14px;
		padding: 14px 16px;
		border-radius: 10px;
		background: #efece4;
		border: 1px solid rgba(17, 17, 20, 0.1);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
	}
	.email-info {
		display: flex;
		flex-direction: column;
		gap: 3px;
		min-width: 0;
	}
	.email-val {
		font-size: 14px;
		font-weight: 600;
		color: var(--ink);
		word-break: break-all;
	}
	.email-actions {
		display: inline-flex;
		align-items: center;
		gap: 14px;
	}
	.social-ledger {
		margin-top: 16px;
		border-top: 1px solid rgba(17, 17, 20, 0.1);
	}
	.social-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-block: 11px;
		border-bottom: 1px solid rgba(17, 17, 20, 0.1);
		color: var(--ink);
		text-decoration: none;
		transition: color 0.2s ease;
	}
	.social-name {
		font-size: 14px;
		font-weight: 600;
	}
	.social-meta {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 10.5px;
		color: var(--muted);
		transition: color 0.2s ease;
	}
	.social-arrow {
		transition: transform 0.2s var(--ease-enter);
	}
	.social-row:hover {
		color: var(--accent);
	}
	.social-row:hover .social-meta {
		color: var(--accent);
	}
	.social-row:hover .social-arrow {
		transform: translate(2px, -2px);
	}
	@media (max-width: 960px) {
		.about-grid {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 520px) {
		.dossier-sheet {
			padding: 18px;
			min-height: 295px;
		}
		.ledger-row,
		.tl-entry {
			grid-template-columns: 1fr;
			gap: 4px;
		}
	}
</style>

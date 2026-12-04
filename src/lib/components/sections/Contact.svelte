<script lang="ts">
	import ProximityText from '$lib/components/ui/ProximityText.svelte';
	import GhostMarquee from '$lib/components/ui/GhostMarquee.svelte';
	import { magnetic } from '$lib/actions/magnetic';
	import { reveal } from '$lib/actions/reveal';
	import type { Profile, SocialLink } from '$lib/types/portfolio';

	let {
		profile,
		socialLinks
	}: {
		profile: Profile;
		socialLinks: SocialLink[];
	} = $props();

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	const emailLink = $derived(socialLinks.find((l) => l.href.startsWith('mailto:')));
	const emailAddress = $derived(
		emailLink ? emailLink.href.replace(/^mailto:/i, '') : ''
	);

	const stickerPalette = [
		{ bg: '#d7ff3f', fg: '#111114' },
		{ bg: '#ffffff', fg: '#111114' },
		{ bg: '#4f3cf0', fg: '#ffffff' },
		{ bg: '#ff3e00', fg: '#ffffff' }
	];

	async function copyEmail() {
		if (!emailAddress || typeof navigator === 'undefined' || !navigator.clipboard) return;
		try {
			await navigator.clipboard.writeText(emailAddress);
			copied = true;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copied = false;
			}, 2200);
		} catch {
			copied = false;
		}
	}
</script>

<section id="contact" class="contact-sec">
	<div class="contact-ghost" aria-hidden="true">
		<GhostMarquee
			text="LET'S WORK TOGETHER — {profile.name.toUpperCase()} — FRONTEND & WEB INTERFACES — "
			inverted={true}
			size="hero"
		/>
	</div>

	<div class="ag-container contact-in">
		<div class="contact-meta">
			<span class="mono-label">(06) Contact</span>
			<span class="mono-label text-[var(--lime)]">Get in touch</span>
		</div>
		<div class="contact-hairline" aria-hidden="true"></div>

		<div class="contact-headline" use:reveal>
			<ProximityText lines={["Let's", 'talk.']} as="h2" class="contact-prox" />
		</div>

		<p class="contact-lead" use:reveal={{ delay: 80 }}>
			Open to frontend engineering roles, product collaborations, or a straightforward conversation
			about building for the web.
		</p>

		{#if emailAddress}
			<div class="email-block" use:reveal={{ delay: 140 }}>
				<a
					href="mailto:{emailAddress}"
					class="email-link"
					use:magnetic={{ radius: 130, strengthX: 0.14, strengthY: 0.2 }}
					data-cursor="link"
				>
					{emailAddress}
				</a>

				<button
					type="button"
					class="copy-btn"
					class:copied
					onclick={copyEmail}
					use:magnetic
					data-cursor="link"
				>
					{copied ? 'Copied ✓' : 'Copy email'}
				</button>
			</div>
		{/if}

		<div class="social-row" use:reveal={{ delay: 200 }}>
			{#each socialLinks as link, i (link.label)}
				{@const color = stickerPalette[i % stickerPalette.length]}
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a
					href={link.href}
					target={link.external ? '_blank' : undefined}
					rel={link.external ? 'noopener noreferrer' : undefined}
					class="social-sticker"
					style:background-color={color.bg}
					style:color={color.fg}
					style:--rot="{i % 2 === 0 ? -2.2 : 2.2}deg"
					use:magnetic
					data-cursor="link"
				>
					<span>{link.label}</span>
					<span aria-hidden="true">&#8599;</span>
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/each}
		</div>
	</div>
</section>

<style>
	.contact-sec {
		position: relative;
		overflow: hidden;
		background: var(--ink);
		color: var(--paper);
		padding-top: clamp(110px, 12vw, 160px);
		padding-bottom: clamp(80px, 9vw, 120px);
		isolation: isolate;
	}
	.contact-ghost {
		position: absolute;
		left: 0;
		right: 0;
		top: 32%;
		z-index: 0;
		opacity: 0.55;
		pointer-events: none;
	}
	.contact-in {
		position: relative;
		z-index: 2;
	}
	.contact-meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-bottom: 14px;
		color: rgba(239, 236, 228, 0.62);
	}
	.contact-hairline {
		height: 1px;
		background: rgba(239, 236, 228, 0.16);
		margin-bottom: clamp(32px, 4vw, 56px);
	}
	.contact-headline {
		color: var(--paper);
	}
	.contact-lead {
		margin: clamp(24px, 3vw, 40px) 0 0;
		max-width: 52ch;
		font-size: clamp(16px, 1.8vw, 20px);
		line-height: 1.65;
		color: rgba(239, 236, 228, 0.72);
	}
	.email-block {
		margin-top: clamp(36px, 5vw, 56px);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 20px;
	}
	.email-link {
		display: inline-block;
		font-size: clamp(24px, 4.2vw, 58px);
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--lime);
		text-decoration: none;
		border-bottom: 2px solid rgba(215, 255, 63, 0.45);
		padding-bottom: 4px;
		word-break: break-all;
		transition:
			border-color 0.25s ease,
			transform 0.3s var(--ease-enter);
	}
	.email-link:hover {
		border-color: var(--lime);
	}
	.copy-btn {
		padding: 11px 20px;
		border-radius: 9999px;
		border: 1px solid rgba(239, 236, 228, 0.25);
		background: transparent;
		color: var(--paper);
		font-size: 13.5px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			color 0.25s ease,
			border-color 0.25s ease,
			transform 0.3s var(--ease-enter);
	}
	.copy-btn:hover,
	.copy-btn.copied {
		background: var(--lime);
		color: var(--ink);
		border-color: var(--lime);
	}
	.social-row {
		margin-top: clamp(44px, 6vw, 72px);
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
	}
	.social-sticker {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 13px 24px;
		border-radius: 9999px;
		border: 4px solid var(--paper);
		text-decoration: none;
		font-weight: 700;
		font-size: 18px;
		letter-spacing: -0.01em;
		box-shadow: 0 14px 28px -12px rgba(0, 0, 0, 0.6);
		transform: rotate(var(--rot, 0deg));
		transition: transform 0.3s var(--ease-enter);
	}
	.social-sticker:hover {
		transform: rotate(0deg) scale(1.06);
	}
</style>

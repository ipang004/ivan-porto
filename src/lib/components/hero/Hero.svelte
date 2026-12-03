<script lang="ts">
	import { onMount } from 'svelte';
	import GhostMarquee from '$lib/components/ui/GhostMarquee.svelte';
	import ProximityText from '$lib/components/ui/ProximityText.svelte';
	import RollingWord from '$lib/components/ui/RollingWord.svelte';
	import Halo from '$lib/components/hero/Halo.svelte';
	import Lanyard from '$lib/components/hero/Lanyard.svelte';
	import StickerPile from '$lib/components/hero/StickerPile.svelte';
	import { magnetic } from '$lib/actions/magnetic';
	import type { Profile, TechItem } from '$lib/types/portfolio';

	let {
		profile,
		stackRow1,
		stackRow2,
		play = false,
		onNavigate
	}: {
		profile: Profile;
		stackRow1: TechItem[];
		stackRow2: TechItem[];
		play?: boolean;
		onNavigate: (id: string) => void;
	} = $props();

	let heroEl = $state<HTMLElement | null>(null);
	let innerEl = $state<HTMLDivElement | null>(null);
	let anchorX = $state(900);
	let haloY = $state(480);
	let clockText = $state('');

	const shortYear = $derived(String(new Date().getFullYear()).slice(-2));
	const city = $derived(profile.location.split(',')[0]?.trim() || profile.location);

	const nameLines = $derived.by(() => {
		const parts = profile.name.trim().split(/\s+/);
		if (parts.length <= 1) return [`${profile.name}.`];
		const last = `${parts[parts.length - 1]}.`;
		const first = parts.slice(0, -1).join(' ');
		return [first, last];
	});

	const ghostText = 'FRONTEND — SVELTEKIT — TYPESCRIPT — TAILWIND — ';
	const rollingWords = [
		'smooth interfaces',
		'fast platforms',
		'scalable SaaS',
		'typed, clean code'
	];

	function handleMetrics(m: { anchorX: number; ropeLen: number; isSmall: boolean }) {
		anchorX = m.anchorX;
		haloY = m.ropeLen + (m.isSmall ? 150 : 250);
	}

	onMount(() => {
		const fmt = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Jakarta',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false
		});
		const tick = () => {
			clockText = `${profile.location}  ${fmt.format(new Date())} WIB`;
		};
		tick();
		const timer = setInterval(tick, 1000);

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let rafId = 0;

		function onScroll() {
			if (reduce || rafId || !heroEl || !innerEl) return;
			rafId = requestAnimationFrame(() => {
				rafId = 0;
				if (!heroEl || !innerEl) return;
				const h = heroEl.offsetHeight || 1;
				const progress = Math.max(0, Math.min(1, window.scrollY / h));
				innerEl.style.opacity = String(Math.max(0.15, 1 - progress * 0.9));
				innerEl.style.transform = `translate3d(0, ${-progress * 36}px, 0)`;
			});
		}

		if (!reduce) {
			window.addEventListener('scroll', onScroll, { passive: true });
		}

		return () => {
			clearInterval(timer);
			if (rafId) cancelAnimationFrame(rafId);
			window.removeEventListener('scroll', onScroll);
		};
	});

	function handleNav(e: MouseEvent, id: string) {
		e.preventDefault();
		onNavigate(id);
	}
</script>

<header id="top" bind:this={heroEl} class="hero" class:play>
	<div class="hero-ghost">
		<GhostMarquee text={ghostText} size="hero" />
	</div>

	<Halo {profile} {anchorX} anchorY={haloY} {play} />

	<Lanyard {profile} topTechs={stackRow1} {heroEl} {play} onMetrics={handleMetrics} />

	<StickerPile {profile} {stackRow1} {stackRow2} {heroEl} {play} />

	<div bind:this={innerEl} class="inner ag-container">
		<div class="meta rr" style="--d:100">
			<span>({profile.role})</span>
			<span class="live">
				<i aria-hidden="true"></i>
				<b>{clockText || profile.location}</b>
			</span>
			<span class="meta-year">Portfolio &rsquo;{shortYear}</span>
		</div>

		<div class="mid">
			<div class="role rr" style="--d:700">
				I build <RollingWord words={rollingWords} />
			</div>
			<p class="lead rr" style="--d:800">
				Frontend developer based in {city}. I build production web platforms with
				<b>{profile.focus}</b>, from academic repositories to national education sites, and I enjoy
				learning new things in web development along the way.
			</p>
			<div class="cta rr" style="--d:920">
				<a
					href="#projects"
					class="cta-btn"
					use:magnetic
					onclick={(e) => handleNav(e, 'projects')}
					data-cursor="link"
				>
					View projects
					<span class="arr" aria-hidden="true">&rarr;</span>
				</a>
				<a
					href="#contact"
					class="cta-link"
					use:magnetic
					onclick={(e) => handleNav(e, 'contact')}
					data-cursor="link"
				>
					Get in touch
				</a>
			</div>
		</div>

		<div class="hero-name">
			<ProximityText lines={nameLines} {play} animateEntrance={true} as="h1" />
		</div>
	</div>
</header>

<style>
	.hero {
		position: relative;
		overflow: hidden;
		min-height: max(720px, calc(100vh - 64px));
		isolation: isolate;
		background: var(--paper);
	}
	.hero-ghost {
		position: absolute;
		left: 0;
		right: 0;
		top: 26%;
		z-index: 0;
		pointer-events: none;
	}
	.inner {
		position: relative;
		z-index: 2;
		min-height: inherit;
		padding-top: 26px;
		padding-bottom: 14px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		pointer-events: none;
		will-change: transform, opacity;
	}
	.inner > * {
		pointer-events: auto;
	}
	.meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: 12px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: #44444a;
	}
	.meta .live {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.meta .live b {
		font-weight: 500;
	}
	.meta .live i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #16a34a;
		box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.6);
		animation: ag-pulse 2s infinite;
	}
	.mid {
		max-width: 430px;
		margin-top: 34px;
	}
	.role {
		font-size: clamp(24px, 2.5vw, 34px);
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1.25;
		color: var(--ink);
	}
	.lead {
		margin-top: 18px;
		font-size: 16px;
		line-height: 1.7;
		color: var(--muted);
	}
	.lead b {
		color: var(--ink);
		font-weight: 600;
	}
	.cta {
		display: flex;
		align-items: center;
		gap: 18px;
		margin-top: 26px;
	}
	.cta-btn {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		padding: 6px 6px 6px 24px;
		border-radius: 9999px;
		background: var(--ink);
		color: #ffffff;
		text-decoration: none;
		font-weight: 500;
		font-size: 16px;
		transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.cta-btn .arr {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--lime);
		color: var(--ink);
		font-size: 18px;
		transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.cta-btn:hover .arr {
		transform: rotate(45deg);
	}
	.cta-link {
		position: relative;
		color: var(--ink);
		text-decoration: none;
		font-weight: 500;
		font-size: 16px;
		padding: 4px 0;
		display: inline-block;
	}
	.cta-link::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 2px;
		background: var(--ink);
		transform-origin: right;
		transition: transform 0.45s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.cta-link:hover::after {
		transform: scaleX(0);
	}
	.hero-name {
		margin-top: auto;
		padding-top: 20px;
		pointer-events: none;
	}
	.hero:not(.play) .rr {
		opacity: 0;
	}
	.hero.play .rr {
		animation: agRise 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		animation-delay: calc(var(--d, 0) * 1ms);
	}
	@keyframes agRise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (max-width: 900px) {
		.inner {
			padding-top: 20px;
			padding-bottom: 10px;
		}
		.mid {
			max-width: 66%;
		}
		.lead {
			font-size: 14px;
		}
		.meta-year {
			display: none;
		}
		.cta {
			flex-wrap: wrap;
		}
	}
	@media (max-width: 560px) {
		.mid {
			max-width: 100%;
		}
	}
</style>

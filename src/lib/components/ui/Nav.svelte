<script lang="ts">
	import type { NavItem, Profile } from '$lib/types/portfolio';

	let {
		items,
		profile,
		activeSection = 'about',
		onNavigate
	}: {
		items: NavItem[];
		profile: Profile;
		activeSection: string;
		onNavigate: (id: string) => void;
	} = $props();

	let menuOpen = $state(false);

	function handleNav(e: MouseEvent, id: string) {
		e.preventDefault();
		menuOpen = false;
		onNavigate(id);
	}

	function handleTop(e: MouseEvent) {
		e.preventDefault();
		menuOpen = false;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function handleKeydown(e: KeyboardEvent) {
		if (menuOpen && e.key === 'Escape') {
			menuOpen = false;
		}
	}

	$effect(() => {
		if (typeof document === 'undefined') return;
		if (menuOpen) {
			document.body.classList.add('locked');
		} else {
			document.body.classList.remove('locked');
		}
		return () => {
			document.body.classList.remove('locked');
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<nav class="ag-nav" aria-label="Primary navigation">
	<div class="ag-nav-in ag-container">
		<a href="#top" class="logo" onclick={handleTop} data-cursor="link">
			{profile.name}
		</a>

		<div class="links" role="list">
			{#each items as item (item.id)}
				<a
					href="#{item.id}"
					class="nav-link"
					class:on={activeSection === item.id}
					aria-current={activeSection === item.id ? 'page' : undefined}
					onclick={(e) => handleNav(e, item.id)}
					data-cursor="link"
				>
					<span class="roll-a">{item.label}</span>
					<span class="roll-b" aria-hidden="true">{item.label}</span>
				</a>
			{/each}
		</div>

		<button
			type="button"
			class="menu-toggle"
			aria-expanded={menuOpen}
			aria-controls="mobile-nav-overlay"
			aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
			onclick={() => (menuOpen = !menuOpen)}
		>
			<span class="mono-label">{menuOpen ? 'Close' : 'Menu'}</span>
			<span class="menu-dot" class:open={menuOpen} aria-hidden="true"></span>
		</button>
	</div>
</nav>

{#if menuOpen}
	<div id="mobile-nav-overlay" class="mobile-overlay" role="dialog" aria-modal="true" aria-label="Navigation menu">
		<div class="mobile-top ag-container">
			<span class="mono-label text-[var(--lime)]">Menu</span>
			<button
				type="button"
				class="mobile-close"
				onclick={() => (menuOpen = false)}
			>
				Close
			</button>
		</div>

		<ul class="mobile-links ag-container">
			{#each items as item, idx (item.id)}
				<li>
					<a
						href="#{item.id}"
						class:active={activeSection === item.id}
						onclick={(e) => handleNav(e, item.id)}
					>
						<span class="idx mono-label">(0{idx + 1})</span>
						<span class="lbl">{item.label}</span>
					</a>
				</li>
			{/each}
		</ul>

		<div class="mobile-foot ag-container mono-label">
			<span>{profile.role}</span>
			<span>{profile.location}</span>
		</div>
	</div>
{/if}

<style>
	.ag-nav {
		position: sticky;
		top: 0;
		z-index: 60;
		height: 64px;
		background: rgba(239, 236, 228, 0.82);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--line);
	}
	.ag-nav-in {
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.logo {
		font-weight: 700;
		font-size: 18px;
		letter-spacing: -0.02em;
		color: var(--ink);
		text-decoration: none;
	}
	.links {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.nav-link {
		position: relative;
		display: block;
		overflow: hidden;
		height: 36px;
		padding: 0 14px;
		border-radius: 9999px;
		color: var(--ink);
		text-decoration: none;
		font-size: 14px;
		font-weight: 500;
		transition:
			background-color 0.25s ease,
			color 0.25s ease;
	}
	.nav-link span {
		display: flex;
		align-items: center;
		height: 36px;
		transition: transform 0.45s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.nav-link:hover span,
	.nav-link:focus-visible span {
		transform: translateY(-100%);
	}
	.nav-link:hover,
	.nav-link.on {
		background: var(--ink);
		color: var(--paper);
	}
	.menu-toggle {
		display: none;
		align-items: center;
		gap: 10px;
		height: 38px;
		padding: 0 16px;
		border-radius: 9999px;
		background: var(--ink);
		color: var(--paper);
		border: 0;
		cursor: pointer;
	}
	.menu-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--lime);
		transition: transform 0.3s ease;
	}
	.menu-dot.open {
		transform: scale(1.3);
	}
	.mobile-overlay {
		position: fixed;
		inset: 0;
		z-index: 120;
		background: var(--ink);
		color: var(--paper);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding-bottom: 28px;
	}
	.mobile-top {
		height: 64px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid rgba(239, 236, 228, 0.14);
	}
	.mobile-close {
		background: transparent;
		border: 1px solid rgba(239, 236, 228, 0.24);
		color: var(--paper);
		padding: 6px 14px;
		border-radius: 9999px;
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
	}
	.mobile-links {
		list-style: none;
		margin: 0;
		padding-block: 24px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.mobile-links a {
		display: flex;
		align-items: baseline;
		gap: 16px;
		text-decoration: none;
		color: var(--paper);
		padding: 8px 0;
		border-bottom: 1px solid rgba(239, 236, 228, 0.1);
		transition: color 0.2s ease;
	}
	.mobile-links a.active,
	.mobile-links a:hover {
		color: var(--lime);
	}
	.mobile-links .idx {
		color: rgba(239, 236, 228, 0.5);
	}
	.mobile-links a.active .idx {
		color: var(--lime);
	}
	.mobile-links .lbl {
		font-size: clamp(36px, 10vw, 60px);
		font-weight: 600;
		letter-spacing: -0.04em;
		line-height: 1.05;
	}
	.mobile-foot {
		display: flex;
		justify-content: space-between;
		color: rgba(239, 236, 228, 0.6);
	}

	@media (max-width: 900px) {
		.links {
			display: none;
		}
		.menu-toggle {
			display: inline-flex;
		}
	}
</style>

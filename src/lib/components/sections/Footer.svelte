<script lang="ts">
	import { onMount } from 'svelte';
	import { magnetic } from '$lib/actions/magnetic';
	import type { Profile } from '$lib/types/portfolio';

	let {
		profile
	}: {
		profile: Profile;
	} = $props();

	let clockText = $state('');
	const year = new Date().getFullYear();
	const shortYear = String(year).slice(-2);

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
		return () => clearInterval(timer);
	});

	function scrollTop() {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}
</script>

<footer class="ag-footer">
	<div class="ag-container footer-in">
		<div class="footer-left">
			<span class="live-clock mono-label">
				<i aria-hidden="true"></i>
				<span>{clockText || profile.location}</span>
			</span>
			<span class="mono-label footer-copy">
				Portfolio &rsquo;{shortYear} &middot; &copy; {year} {profile.name}
			</span>
		</div>

		<button
			type="button"
			class="top-btn"
			aria-label="Back to top"
			onclick={scrollTop}
			use:magnetic
			data-cursor="link"
		>
			<svg viewBox="0 0 120 120" class="top-ring" aria-hidden="true">
				<defs>
					<path
						id="ag-top-circ"
						d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"
					/>
				</defs>
				<text>
					<textPath href="#ag-top-circ" textLength="282" lengthAdjust="spacing">
						BACK TO TOP &bull; SCROLL UP &bull;&nbsp;
					</textPath>
				</text>
			</svg>
			<span class="top-arr" aria-hidden="true">&#8593;</span>
		</button>
	</div>
</footer>

<style>
	.ag-footer {
		background: var(--ink);
		color: var(--paper);
		border-top: 1px solid rgba(239, 236, 228, 0.14);
		padding-block: 36px;
	}
	.footer-in {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		flex-wrap: wrap;
	}
	.footer-left {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.live-clock {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--paper);
	}
	.live-clock i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #16a34a;
		box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.6);
		animation: ag-pulse 2s infinite;
	}
	.footer-copy {
		color: rgba(239, 236, 228, 0.56);
	}
	.top-btn {
		position: relative;
		width: 92px;
		height: 92px;
		padding: 0;
		border-radius: 50%;
		border: 1px solid rgba(239, 236, 228, 0.22);
		background: rgba(255, 255, 255, 0.03);
		color: var(--paper);
		display: grid;
		place-items: center;
		cursor: pointer;
		transition:
			border-color 0.3s ease,
			transform 0.3s var(--ease-enter);
	}
	.top-btn:hover {
		border-color: var(--lime);
	}
	.top-ring {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		animation: ag-spin 18s linear infinite;
	}
	.top-ring text {
		font-family: var(--font-mono);
		font-size: 9px;
		fill: rgba(239, 236, 228, 0.72);
		letter-spacing: 0.08em;
	}
	.top-arr {
		width: 38px;
		height: 38px;
		border-radius: 50%;
		background: var(--lime);
		color: var(--ink);
		display: grid;
		place-items: center;
		font-size: 18px;
		font-weight: 700;
		transition: transform 0.35s var(--ease-enter);
	}
	.top-btn:hover .top-arr {
		transform: translateY(-3px);
	}
</style>

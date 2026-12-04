<script lang="ts">
	import { onMount } from 'svelte';
	import type { Profile, TechItem } from '$lib/types/portfolio';

	let {
		profile,
		topTechs,
		replayToken = 0,
		onComplete
	}: {
		profile: Profile;
		topTechs: TechItem[];
		replayToken?: number;
		onComplete?: () => void;
	} = $props();

	const SESSION_KEY = 'ag_loader_seen';

	let visible = $state(false);
	let slidingOut = $state(false);
	let visibleLineCount = $state(0);
	let barActive = $state(false);
	let timers: ReturnType<typeof setTimeout>[] = [];

	const idSlug = $derived(profile.name.toUpperCase().replace(/\s+/g, '-'));
	const roleSlug = $derived(profile.role.toUpperCase().replace(/\s+/g, '-'));
	const stackLine = $derived(
		topTechs
			.slice(0, 3)
			.map((t) => t.name.toUpperCase())
			.join(' / ')
	);

	interface LoaderLine {
		prefix: string;
		value: string;
		highlight?: boolean;
	}

	const lines = $derived<LoaderLine[]>([
		{ prefix: '> scanning badge ...', value: '' },
		{ prefix: '> id     : ', value: idSlug },
		{ prefix: '> role   : ', value: roleSlug },
		{ prefix: '> stack  : ', value: stackLine },
		{ prefix: '> ', value: 'ACCESS GRANTED', highlight: true }
	]);

	function clearTimers() {
		for (const t of timers) clearTimeout(t);
		timers = [];
	}

	function finish() {
		if (slidingOut) return;
		clearTimers();
		slidingOut = true;
		if (typeof document !== 'undefined') {
			document.body.classList.remove('locked');
		}
		if (typeof sessionStorage !== 'undefined') {
			sessionStorage.setItem(SESSION_KEY, '1');
		}
		timers.push(
			setTimeout(() => {
				onComplete?.();
			}, 450)
		);
		timers.push(
			setTimeout(() => {
				visible = false;
			}, 950)
		);
	}

	function startScan(force = false) {
		clearTimers();
		if (typeof window === 'undefined') return;

		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const seen = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_KEY) === '1';

		if (reduce || (!force && seen)) {
			visible = false;
			slidingOut = false;
			document.body.classList.remove('locked');
			onComplete?.();
			return;
		}

		visible = true;
		slidingOut = false;
		visibleLineCount = 0;
		barActive = false;
		document.body.classList.add('locked');

		requestAnimationFrame(() => {
			barActive = true;
		});

		const totalLines = 5;
		for (let i = 0; i < totalLines; i++) {
			timers.push(
				setTimeout(() => {
					visibleLineCount = i + 1;
				}, 150 + i * 260)
			);
		}
		timers.push(setTimeout(finish, 150 + totalLines * 260 + 450));
	}

	let mounted = false;

	onMount(() => {
		mounted = true;
		startScan(false);
		return () => {
			clearTimers();
			document.body.classList.remove('locked');
		};
	});

	$effect(() => {
		if (mounted && replayToken > 0) {
			startScan(true);
		}
	});

	function handleKeydown(e: KeyboardEvent) {
		if (visible && !slidingOut && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
			finish();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if visible}
	<button
		type="button"
		class="ag-loader"
		class:done={slidingOut}
		aria-label="Badge access scan. Click or press Escape to skip."
		onclick={finish}
	>
		<div class="box" role="status" aria-live="polite">
			<pre>{#each lines.slice(0, visibleLineCount) as line (line.prefix + line.value)}<span class="log-line">{line.prefix}{#if line.value}<b class:lime={line.highlight}>{line.value}</b>{/if}</span>{/each}</pre>
			<div class="bar">
				<i class:active={barActive}></i>
			</div>
			<span class="skip-btn">click to skip</span>
		</div>
	</button>
{/if}

<style>
	.ag-loader {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		padding: 0;
		text-align: left;
		z-index: 200;
		background: #0b0b10;
		color: var(--lime);
		display: grid;
		place-items: center;
		font-family: var(--font-mono);
		transition: transform 0.9s cubic-bezier(0.76, 0, 0.24, 1);
		cursor: pointer;
	}
	.ag-loader.done {
		transform: translateY(-100%);
		pointer-events: none;
	}
	.box {
		width: min(420px, 86vw);
	}
	pre {
		font-family: var(--font-mono);
		font-weight: 400;
		font-size: 13px;
		line-height: 1.9;
		min-height: 150px;
		white-space: pre-wrap;
		color: #b9d62f;
		margin: 0;
	}
	pre b {
		color: #ffffff;
		font-weight: 500;
	}
	pre b.lime {
		color: var(--lime);
	}
	.log-line {
		display: block;
	}
	.bar {
		height: 3px;
		background: rgba(255, 255, 255, 0.12);
		border-radius: 3px;
		overflow: hidden;
		margin-top: 14px;
	}
	.bar i {
		display: block;
		height: 100%;
		width: 0;
		background: var(--lime);
		transition: width 1.25s cubic-bezier(0.5, 0, 0.2, 1);
	}
	.bar i.active {
		width: 100%;
	}
	.skip-btn {
		display: block;
		margin-top: 14px;
		padding: 0;
		border: 0;
		background: transparent;
		font-family: var(--font-mono);
		font-size: 11px;
		color: #888894;
		cursor: pointer;
	}
	.skip-btn:hover {
		color: #ffffff;
	}
</style>

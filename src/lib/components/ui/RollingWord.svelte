<script lang="ts">
	import { onMount } from 'svelte';

	let {
		words,
		intervalMs = 2300
	}: {
		words: string[];
		intervalMs?: number;
	} = $props();

	let currentIndex = $state(0);
	let boxWidth = $state<number | null>(null);
	let colEl = $state<HTMLSpanElement | null>(null);

	function measure(idx: number) {
		if (!colEl) return;
		const child = colEl.children[idx] as HTMLElement | undefined;
		if (child) {
			boxWidth = child.offsetWidth;
		}
	}

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		measure(0);
		document.fonts?.ready.then(() => measure(currentIndex));

		const onResize = () => measure(currentIndex);
		window.addEventListener('resize', onResize, { passive: true });

		let timer: ReturnType<typeof setInterval> | null = null;
		if (!reduce && words.length > 1) {
			timer = setInterval(() => {
				if (document.hidden) return;
				currentIndex = (currentIndex + 1) % words.length;
				measure(currentIndex);
			}, intervalMs);
		}

		return () => {
			if (timer) clearInterval(timer);
			window.removeEventListener('resize', onResize);
		};
	});
</script>

<span
	class="roll"
	style:width={boxWidth !== null ? `${boxWidth}px` : undefined}
>
	<span
		class="roll-col"
		bind:this={colEl}
		style:transform={`translateY(${-currentIndex * 1.25}em)`}
	>
		{#each words as word (word)}
			<span>{word}</span>
		{/each}
	</span>
</span>

<style>
	.roll {
		display: inline-block;
		height: 1.25em;
		overflow: hidden;
		vertical-align: bottom;
		background: var(--lime);
		color: var(--ink);
		padding: 0 0.3em;
		margin-left: 0.1em;
		border-radius: 0.28em;
		transition: width 0.55s cubic-bezier(0.7, 0, 0.2, 1);
		box-sizing: content-box;
	}
	.roll-col {
		display: block;
		transition: transform 0.6s cubic-bezier(0.7, 0, 0.2, 1);
	}
	.roll-col span {
		display: block;
		width: max-content;
		height: 1.25em;
		line-height: 1.25em;
		white-space: nowrap;
	}
</style>

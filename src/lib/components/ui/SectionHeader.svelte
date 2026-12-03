<script lang="ts">
	import { reveal } from '$lib/actions/reveal';

	let {
		index,
		label,
		title,
		meta = '',
		inverted = false
	}: {
		index: string;
		label: string;
		title: string | string[];
		meta?: string;
		inverted?: boolean;
	} = $props();

	const lines = $derived(Array.isArray(title) ? title : [title]);
</script>

<header class="sec-head" class:inverted>
	<div class="meta-bar">
		<span class="mono-label">({index}) {label}</span>
		{#if meta}
			<span class="mono-label meta-right">{meta}</span>
		{/if}
	</div>
	<div class="hairline" aria-hidden="true"></div>
	<h2 class="sec-title">
		{#each lines as line, i (line + i)}
			<span class="ag-mask-wrap" use:reveal={{ mode: 'mask', delay: i * 60 }}>
				<span class="ag-mask-inner">{line}</span>
			</span>
		{/each}
	</h2>
</header>

<style>
	.sec-head {
		margin-bottom: clamp(40px, 5vw, 68px);
	}
	.meta-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		color: var(--muted);
		padding-bottom: 14px;
	}
	.inverted .meta-bar {
		color: rgba(239, 236, 228, 0.65);
	}
	.hairline {
		height: 1px;
		width: 100%;
		background: var(--line);
		margin-bottom: clamp(24px, 3vw, 40px);
	}
	.inverted .hairline {
		background: rgba(239, 236, 228, 0.16);
	}
	.sec-title {
		font-size: clamp(48px, 8vw, 128px);
		line-height: 0.92;
		letter-spacing: -0.04em;
		font-weight: 560;
		color: var(--ink);
		margin: 0;
	}
	.inverted .sec-title {
		color: var(--paper);
	}
</style>

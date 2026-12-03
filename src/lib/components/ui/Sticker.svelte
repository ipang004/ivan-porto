<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		label = '',
		bg = '#111114',
		fg = '#ffffff',
		rotate = 0,
		class: className = '',
		children
	}: {
		label?: string;
		bg?: string;
		fg?: string;
		rotate?: number;
		class?: string;
		children?: Snippet;
	} = $props();
</script>

<span
	class="ag-sticker {className}"
	style:background-color={bg}
	style:color={fg}
	style:transform={rotate ? `rotate(${rotate}deg)` : undefined}
>
	{#if children}
		{@render children()}
	{:else}
		{label}
	{/if}
</span>

<style>
	.ag-sticker {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 12px 22px;
		border-radius: 9999px;
		border: 4px solid #ffffff;
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: 19px;
		line-height: 1.15;
		letter-spacing: -0.01em;
		white-space: nowrap;
		user-select: none;
		box-shadow: 0 10px 20px -8px rgba(0, 0, 0, 0.35);
	}
</style>

<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.png';
	import Grain from '$lib/components/ui/Grain.svelte';
	import Cursor from '$lib/components/ui/Cursor.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/png" href={favicon} />
</svelte:head>

<div class="min-h-screen bg-[var(--paper)] text-[var(--ink)] relative antialiased">
	<Grain />
	<Cursor />

	<div class="relative z-10">
		{@render children()}
	</div>
</div>

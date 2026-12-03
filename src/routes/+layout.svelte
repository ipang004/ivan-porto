<script lang="ts">
	import '@fontsource/dm-sans';
	import '@fontsource/dm-mono';
	import './layout.css';
	import favicon from '$lib/assets/favicon.png';
	import AbstractBackground from '$lib/components/layout/AbstractBackground.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/png" href={favicon} />
</svelte:head>

<div class="min-h-screen text-zinc-900 relative antialiased">
	<AbstractBackground />

	<div class="relative z-10">
		{@render children()}
	</div>
</div>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { reveal } from '$lib/actions/reveal';

	let {
		id,
		eyebrow,
		title,
		class: className = '',
		titleClass = '',
		children
	}: {
		id: string;
		eyebrow: string;
		title: string;
		class?: string;
		titleClass?: string;
		children: Snippet;
	} = $props();
</script>

<section {id} class="max-w-5xl mx-auto px-4 sm:px-6 py-20 scroll-mt-16 {className}">
	<div use:reveal>
		<div class="mb-10 space-y-2">
			<p class="font-mono text-xs uppercase tracking-widest text-zinc-500">
				{eyebrow}
			</p>
			<h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 {titleClass}">
				{title}
			</h2>
		</div>
		{@render children()}
	</div>
</section>

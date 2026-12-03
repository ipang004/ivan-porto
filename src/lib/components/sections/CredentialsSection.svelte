<script lang="ts">
	import SectionFrame from '$lib/components/layout/SectionFrame.svelte';
	import type { Credential } from '$lib/types/portfolio';

	let { credentials, onOpenImage }: { credentials: Credential[]; onOpenImage: (item: Credential) => void } = $props();

	let selectedCategory = $state<'all' | 'award' | 'certificate' | 'pkl'>('all');

	const filteredCredentials = $derived(
		selectedCategory === 'all'
			? credentials
			: credentials.filter((c) => c.category === selectedCategory)
	);
</script>

<SectionFrame id="credentials" eyebrow="Credentials" title="Honors & Certifications">
	<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
		{#each filteredCredentials as item (item.title)}
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				onclick={() => onOpenImage(item)}
				class="group relative flex flex-col rounded-xl border border-zinc-200/90 bg-white/85 backdrop-blur-md shadow-2xs overflow-hidden cursor-pointer hover:border-zinc-300 hover:shadow-sm transition-all"
			>
				<div class="relative w-full aspect-4/3 overflow-hidden bg-zinc-100/80 border-b border-zinc-200/80">
					<img
						src={item.image}
						alt={item.title}
						class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] select-none pointer-events-none"
						loading="lazy"
					/>
				</div>

				<div class="p-4 space-y-1.5">
					<span class="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
						{item.category}
					</span>
					<h4 class="font-semibold text-sm text-zinc-900 line-clamp-2 group-hover:text-black transition-colors">
						{item.title}
					</h4>
					<p class="text-xs text-zinc-500 flex justify-between pt-1">
						<span class="truncate max-w-[70%]">{item.issuer}</span>
						<span class="font-mono">{item.date}</span>
					</p>
				</div>
			</div>
		{/each}
	</div>
</SectionFrame>

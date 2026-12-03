<script lang="ts">
	import Icon from '@iconify/svelte';
	import SectionFrame from '$lib/components/layout/SectionFrame.svelte';
	import { socialLinks } from '$lib/data';
</script>

<SectionFrame id="contact" eyebrow="Contact" title="Let's get in touch" class="text-center">
	<p class="text-zinc-600 mb-8 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
		Open to frontend engineering roles, collaborations, or simply talking about web development.
	</p>
	<div class="flex flex-wrap gap-3 justify-center items-center">
		{#each socialLinks as link (link.label)}
			<a
				href={link.href}
				target={link.external ? '_blank' : undefined}
				rel={link.external ? 'noopener noreferrer' : undefined}
				class="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg border border-zinc-200 bg-white/90 hover:bg-white hover:border-zinc-300 shadow-2xs text-zinc-800 hover:text-black text-sm font-medium transition-all"
			>
				<Icon icon={link.icon} class="size-4 shrink-0 text-zinc-800" />
				<span>{link.label}</span>
			</a>
		{/each}
	</div>
</SectionFrame>

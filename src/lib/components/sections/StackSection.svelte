<script lang="ts">
	import SectionFrame from '$lib/components/layout/SectionFrame.svelte';
	import { getSkillIconUrl, stackRow1, stackRow2 } from '$lib/data';

	const row1Track = [...stackRow1, ...stackRow1];
	const row2Track = [...stackRow2, ...stackRow2];
</script>

<SectionFrame id="stack" eyebrow="Stack" title="Technologies & Tools">
	<div class="space-y-8 select-none">
		<div class="w-full flex flex-col gap-3">
			<p class="text-xs text-zinc-500 font-medium">Languages & Frameworks</p>

			<div
				class="w-full overflow-hidden"
				style="
					-webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
					mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
				"
			>
				<div class="animate-marquee-left flex items-center" style="will-change: transform;">
					<div class="flex shrink-0 gap-3 items-center pr-3">
						{#each row1Track as tech, idx (tech.name + '-a-' + idx)}
							<div class="flex shrink-0 items-center gap-2.5 bg-white/90 border border-zinc-200 py-2 px-3.5 rounded-lg shadow-2xs hover:border-zinc-300 transition-colors cursor-default">
								<img src={getSkillIconUrl(tech.slug)} alt={tech.name} class="w-5 h-5 object-contain shrink-0" loading="lazy" />
								<span class="text-xs text-zinc-800 font-medium whitespace-nowrap">{tech.name}</span>
							</div>
						{/each}
					</div>
					<div class="flex shrink-0 gap-3 items-center pr-3" aria-hidden="true">
						{#each row1Track as tech, idx (tech.name + '-b-' + idx)}
							<div class="flex shrink-0 items-center gap-2.5 bg-white/90 border border-zinc-200 py-2 px-3.5 rounded-lg shadow-2xs hover:border-zinc-300 transition-colors cursor-default">
								<img src={getSkillIconUrl(tech.slug)} alt={tech.name} class="w-5 h-5 object-contain shrink-0" loading="lazy" />
								<span class="text-xs text-zinc-800 font-medium whitespace-nowrap">{tech.name}</span>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<div class="w-full flex flex-col gap-3">
			<p class="text-xs text-zinc-500 font-medium">Tools & Workflow</p>

			<div
				class="w-full overflow-hidden"
				style="
					-webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
					mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
				"
			>
				<div class="animate-marquee-right flex items-center" style="will-change: transform;">
					<div class="flex shrink-0 gap-3 items-center pr-3">
						{#each row2Track as tech, idx (tech.name + '-a-' + idx)}
							<div class="flex shrink-0 items-center gap-2.5 bg-white/90 border border-zinc-200 py-2 px-3.5 rounded-lg shadow-2xs hover:border-zinc-300 transition-colors cursor-default">
								<img src={getSkillIconUrl(tech.slug)} alt={tech.name} class="w-5 h-5 object-contain shrink-0" loading="lazy" />
								<span class="text-xs text-zinc-800 font-medium whitespace-nowrap">{tech.name}</span>
							</div>
						{/each}
					</div>
					<div class="flex shrink-0 gap-3 items-center pr-3" aria-hidden="true">
						{#each row2Track as tech, idx (tech.name + '-b-' + idx)}
							<div class="flex shrink-0 items-center gap-2.5 bg-white/90 border border-zinc-200 py-2 px-3.5 rounded-lg shadow-2xs hover:border-zinc-300 transition-colors cursor-default">
								<img src={getSkillIconUrl(tech.slug)} alt={tech.name} class="w-5 h-5 object-contain shrink-0" loading="lazy" />
								<span class="text-xs text-zinc-800 font-medium whitespace-nowrap">{tech.name}</span>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
</SectionFrame>

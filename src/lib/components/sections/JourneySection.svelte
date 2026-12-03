<script lang="ts">
	import SectionFrame from '$lib/components/layout/SectionFrame.svelte';
	import JourneyCard from './JourneyCard.svelte';
	import { journey } from '$lib/data';
</script>

<SectionFrame id="journey" eyebrow="Journey" title="Experience & Education">
	<div class="relative mt-4">
		<!-- Symmetrical Vertical Spine with Flowing Light Beam (Pure CSS GPU transform, 0% CPU) -->
		<div
			class="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-7 bottom-7 w-[2px] bg-zinc-200 overflow-hidden rounded-full"
			aria-hidden="true"
		>
			<div class="timeline-flow-beam"></div>
		</div>

		<div class="flex flex-col gap-10">
			{#each journey as milestone, i (milestone.type)}
				<JourneyCard {milestone} index={i} />
			{/each}
		</div>
	</div>
</SectionFrame>

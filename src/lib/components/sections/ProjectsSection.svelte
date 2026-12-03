<script lang="ts">
	import SectionFrame from '$lib/components/layout/SectionFrame.svelte';
	import type { Project } from '$lib/types/portfolio';

	let {
		projects,
		onOpenModal
	}: {
		projects: Project[];
		onOpenModal: (project: Project) => void;
	} = $props();

	let activeIndex = $state(0);
</script>

<SectionFrame id="projects" eyebrow="Selected Works" title="Featured Projects">
	<!-- Desktop: Interactive Expanding Accordion Showcase (Pure CSS flex transition, 0% idle CPU) -->
	<div class="hidden md:flex items-stretch gap-3 h-[460px] w-full">
		{#each projects as project, i (project.name)}
			{@const isActive = activeIndex === i}
			<button
				type="button"
				onmouseenter={() => (activeIndex = i)}
				onfocus={() => (activeIndex = i)}
				onclick={() => onOpenModal(project)}
				class="group relative overflow-hidden rounded-2xl border text-left cursor-pointer transition-[flex-grow,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between
					{isActive
					? 'flex-[4] border-zinc-300 bg-white shadow-lg shadow-zinc-900/5'
					: 'flex-[0.75] border-zinc-200/90 bg-zinc-100/80 hover:border-zinc-300'}"
			>
				<!-- Background Preview Stage -->
				<div
					class="relative w-full overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
						{isActive ? 'h-[64%] bg-zinc-100/90 p-5 flex items-center justify-center border-b border-zinc-200/80' : 'h-full bg-zinc-200/60'}"
				>
					{#if project.image}
						<img
							src={project.image}
							alt="Screenshot {project.name}"
							class="transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] select-none
								{isActive
								? 'max-w-full max-h-full object-contain drop-shadow-sm group-hover:scale-[1.03]'
								: 'w-full h-full object-cover opacity-35 grayscale group-hover:opacity-55'}"
							loading="lazy"
						/>
					{/if}

					<!-- Collapsed Spine Label -->
					{#if !isActive}
						<div class="absolute inset-0 flex flex-col items-center justify-between py-5 px-2 bg-gradient-to-b from-white/75 via-white/30 to-white/85">
							<span class="font-mono text-xs font-medium text-zinc-500">0{i + 1}</span>
							<span
								class="text-xs font-semibold tracking-wide text-zinc-800 whitespace-nowrap"
								style="writing-mode: vertical-rl; transform: rotate(180deg);"
							>
								{project.name}
							</span>
							<span class="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
						</div>
					{/if}
				</div>

				<!-- Expanded Card Content -->
				{#if isActive}
					<div class="p-5 sm:p-6 flex flex-col justify-between flex-1 bg-white">
						<div class="space-y-1.5">
							<div class="flex items-baseline justify-between gap-3">
								<div class="flex items-center gap-2.5 min-w-0">
									<span class="font-mono text-xs text-zinc-400">0{i + 1}</span>
									<h3 class="text-lg font-semibold tracking-tight text-zinc-900 truncate">
										{project.name}
									</h3>
								</div>
								<span class="shrink-0 font-mono text-xs text-zinc-500 group-hover:text-zinc-900 transition-colors">
									{project.environment ?? 'Live'} ↗
								</span>
							</div>

							<p class="text-sm text-zinc-600 leading-relaxed line-clamp-2">
								{project.description}
							</p>
						</div>

						<div class="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100">
							<p class="font-mono text-xs text-zinc-400 truncate">
								{project.tags.join(' · ')}
							</p>
							<span class="text-xs font-medium text-zinc-900 shrink-0">
								Open details →
							</span>
						</div>
					</div>
				{/if}
			</button>
		{/each}
	</div>

	<!-- Mobile: Clean Editorial List -->
	<div class="grid grid-cols-1 gap-8 md:hidden">
		{#each projects as project, i (project.name)}
			<button
				type="button"
				onclick={() => onOpenModal(project)}
				class="group text-left cursor-pointer flex flex-col gap-3"
			>
				<div class="w-full aspect-16/10 rounded-2xl bg-zinc-200/70 border border-zinc-200 p-4 flex items-center justify-center overflow-hidden">
					{#if project.image}
						<img
							src={project.image}
							alt="Screenshot {project.name}"
							class="max-w-full max-h-full object-contain drop-shadow-sm"
							loading="lazy"
						/>
					{/if}
				</div>
				<div class="px-1 space-y-1">
					<div class="flex items-baseline justify-between gap-2">
						<h3 class="text-base font-semibold text-zinc-900">
							<span class="font-mono text-xs text-zinc-400 mr-1.5">0{i + 1}</span>{project.name}
						</h3>
						<span class="font-mono text-xs text-zinc-500">{project.environment ?? 'Live'} ↗</span>
					</div>
					<p class="text-sm text-zinc-600 line-clamp-2">{project.description}</p>
					<p class="font-mono text-xs text-zinc-400 pt-0.5">{project.tags.join(' · ')}</p>
				</div>
			</button>
		{/each}
	</div>
</SectionFrame>

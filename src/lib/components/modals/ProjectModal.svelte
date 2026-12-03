<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { getSkillIconUrl } from '$lib/data';
	import type { Project } from '$lib/types/portfolio';

	let {
		project,
		open = $bindable(false)
	}: {
		project: Project;
		open: boolean;
	} = $props();

	let currentIndex = $state(0);
	const images = $derived(project.images ?? (project.image ? [project.image] : []));

	function prev() {
		currentIndex = (currentIndex - 1 + images.length) % images.length;
	}

	function next() {
		currentIndex = (currentIndex + 1) % images.length;
	}

	function close() {
		open = false;
		currentIndex = 0;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!open) return;
		if (e.key === 'Escape') close();
		if (e.key === 'ArrowLeft') prev();
		if (e.key === 'ArrowRight') next();
	}

	$effect(() => {
		if (open) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = '';
		}
		return () => {
			document.body.style.overflow = '';
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
		onclick={(e) => e.target === e.currentTarget && close()}
	>
		<div
			transition:scale={{ duration: 150, start: 0.97 }}
			class="relative w-full max-w-3xl rounded-xl overflow-hidden bg-white border border-zinc-200 shadow-2xl flex flex-col max-h-[90vh]"
		>
			<div class="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50/80">
				<span class="text-xs font-mono text-zinc-600">
					{project.environment ?? 'Project'}
				</span>
				<button
					onclick={close}
					class="w-7 h-7 rounded-md hover:bg-zinc-200/70 flex items-center justify-center text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
					aria-label="Close modal"
				>
					✕
				</button>
			</div>

			<div class="overflow-y-auto flex-1">
				{#if images.length > 0}
					<div class="relative bg-zinc-100 border-b border-zinc-200">
						<div class="aspect-16/10 w-full flex items-center justify-center p-4">
							<img
								src={images[currentIndex]}
								alt="Screenshot {project.name} {currentIndex + 1}"
								class="max-w-full max-h-full object-contain"
							/>
						</div>

						{#if images.length > 1}
							<button
								onclick={prev}
								class="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-zinc-200 shadow-sm flex items-center justify-center text-zinc-800 cursor-pointer"
								aria-label="Previous image"
							>
								←
							</button>
							<button
								onclick={next}
								class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-zinc-200 shadow-sm flex items-center justify-center text-zinc-800 cursor-pointer"
								aria-label="Next image"
							>
								→
							</button>
						{/if}
					</div>
				{/if}

				<div class="p-6 space-y-5">
					<h2 class="text-xl font-semibold text-zinc-900">{project.name}</h2>
					<p class="text-sm leading-relaxed text-zinc-600">
						{project.detail ?? project.description}
					</p>

					<div class="space-y-2.5">
						<p class="text-xs font-mono text-zinc-500">Tech Stack</p>
						<img
							src={getSkillIconUrl(project.stackIcons)}
							alt="Tech stack: {project.stackIcons.join(', ')}"
							class="h-7"
						/>
						<div class="flex flex-wrap gap-1.5 pt-1">
							{#each project.tags as tag (tag)}
								<span class="text-[11px] font-mono text-zinc-600 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded-md">
									{tag}
								</span>
							{/each}
						</div>
					</div>
				</div>
			</div>

			<div class="px-6 py-4 border-t border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
				<button
					onclick={close}
					class="text-xs text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
				>
					Close
				</button>

				{#if project.href && project.href !== '#'}
					<a
						href={project.href}
						target="_blank"
						rel="noopener noreferrer"
						class="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-black text-white font-medium text-xs transition-colors"
					>
						Visit Site ↗
					</a>
				{/if}
			</div>
		</div>
	</div>
{/if}

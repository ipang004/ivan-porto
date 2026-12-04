<script lang="ts">
	import { fade, scale } from 'svelte/transition';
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
		if (typeof document === 'undefined') return;
		if (open) {
			document.body.classList.add('locked');
		} else {
			document.body.classList.remove('locked');
		}
		return () => {
			document.body.classList.remove('locked');
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-[130] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-label="{project.name} details"
		onclick={(e) => e.target === e.currentTarget && close()}
	>
		<div
			transition:scale={{ duration: 180, start: 0.96 }}
			class="relative w-full max-w-3xl rounded-[20px] overflow-hidden bg-[var(--paper)] border border-[var(--line)] shadow-2xl flex flex-col max-h-[90vh]"
		>
			<div class="px-6 py-4 bg-[#141418] text-[var(--paper)] flex items-center justify-between">
				<span class="mono-label text-[var(--lime)]">
					ACCESS FILE // {project.environment ?? 'PROJECT'}
				</span>
				<button
					type="button"
					onclick={close}
					class="mono-label px-3 py-1 rounded-full border border-white/20 text-white hover:bg-[var(--lime)] hover:text-[var(--ink)] transition-colors cursor-pointer"
					aria-label="Close modal"
				>
					CLOSE [ESC]
				</button>
			</div>

			<div class="overflow-y-auto flex-1">
				{#if images.length > 0}
					<div class="relative bg-[#141418] border-b border-[var(--line)]">
						<div class="aspect-16/10 w-full flex items-center justify-center p-4">
							<img
								src={images[currentIndex]}
								alt="Screenshot {project.name} {currentIndex + 1}"
								width="960"
								height="600"
								class="max-w-full max-h-full object-contain rounded-[10px]"
							/>
						</div>

						{#if images.length > 1}
							<button
								type="button"
								onclick={prev}
								class="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[var(--paper)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
								aria-label="Previous image"
							>
								←
							</button>
							<button
								type="button"
								onclick={next}
								class="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[var(--paper)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
								aria-label="Next image"
							>
								→
							</button>
						{/if}
					</div>
				{/if}

				<div class="p-6 sm:p-8 space-y-5">
					<h2 class="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink)]">
						{project.name}
					</h2>
					<p class="text-base leading-relaxed text-[var(--muted)]">
						{project.detail ?? project.description}
					</p>

					<div class="space-y-2.5 pt-2 border-t border-[var(--line)]">
						<p class="mono-label text-[var(--muted)]">Tech Stack</p>
						<div class="flex flex-wrap gap-2">
							{#each project.tags as tag (tag)}
								<span class="mono-label text-[11px] text-[var(--ink)] bg-white/75 border border-[var(--line)] px-3 py-1 rounded-full">
									{tag}
								</span>
							{/each}
						</div>
					</div>
				</div>
			</div>

			<div class="px-6 py-4 border-t border-[var(--line)] bg-[var(--paper-alt)] flex items-center justify-between">
				<button
					type="button"
					onclick={close}
					class="mono-label text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
				>
					Dismiss
				</button>

				{#if project.href && project.href !== '#'}
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={project.href}
						target="_blank"
						rel="noopener noreferrer"
						class="inline-flex items-center gap-3 pl-5 pr-2 py-1.5 rounded-full bg-[var(--ink)] text-white font-medium text-sm transition-transform hover:scale-[1.02]"
					>
						<span>Visit Live Site</span>
						<span class="w-8 h-8 rounded-full bg-[var(--lime)] text-[var(--ink)] grid place-items-center">
							↗
						</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/if}
			</div>
		</div>
	</div>
{/if}

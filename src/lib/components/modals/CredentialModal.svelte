<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import type { Credential } from '$lib/types/portfolio';

	let {
		credential,
		onClose
	}: {
		credential: Credential | null;
		onClose: () => void;
	} = $props();

	function handleKeydown(e: KeyboardEvent) {
		if (credential && e.key === 'Escape') onClose();
	}

	$effect(() => {
		document.body.style.overflow = credential ? 'hidden' : '';
		return () => {
			document.body.style.overflow = '';
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if credential}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
		onclick={onClose}
	>
		<div
			transition:scale={{ duration: 150, start: 0.97 }}
			class="relative max-w-3xl w-full bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[85vh]"
			onclick={(e) => e.stopPropagation()}
		>
			<div class="relative w-full md:w-1/2 aspect-4/3 md:aspect-auto overflow-hidden bg-zinc-100 flex items-center justify-center border-b md:border-b-0 md:border-r border-zinc-200 p-4">
				<img
					src={credential.image}
					alt={credential.title}
					class="max-w-full max-h-full object-contain rounded select-none"
				/>
			</div>

			<div class="p-6 flex-1 flex flex-col justify-between overflow-y-auto">
				<div class="space-y-4">
					<div class="flex items-start justify-between gap-2">
						<div>
							<span class="font-mono text-[11px] text-zinc-500 uppercase tracking-wider">
								{credential.category}
							</span>
							<h3 class="text-lg font-semibold text-zinc-900 leading-snug mt-1">
								{credential.title}
							</h3>
						</div>
						<button
							type="button"
							onclick={onClose}
							class="text-zinc-500 hover:text-zinc-900 p-1 cursor-pointer"
							aria-label="Close"
						>
							✕
						</button>
					</div>

					<div class="grid grid-cols-2 gap-4 py-3 border-y border-zinc-200 text-xs">
						<div>
							<span class="text-zinc-500 block mb-0.5">Issuer</span>
							<span class="text-zinc-900 font-medium">{credential.issuer}</span>
						</div>
						<div>
							<span class="text-zinc-500 block mb-0.5">Date</span>
							<span class="text-zinc-900 font-mono">{credential.date}</span>
						</div>
					</div>

					<p class="text-sm text-zinc-600 leading-relaxed">
						{credential.description || 'No description provided.'}
					</p>
				</div>

				<div class="pt-5 mt-5 border-t border-zinc-200 flex justify-end">
					<button
						type="button"
						onclick={onClose}
						class="text-xs px-4 py-2 rounded-lg bg-zinc-900 text-white font-medium hover:bg-black transition-colors cursor-pointer"
					>
						Close
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

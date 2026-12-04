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
		if (typeof document === 'undefined') return;
		if (credential) {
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

{#if credential}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 z-[130] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-label="{credential.title} certificate"
		onclick={(e) => e.target === e.currentTarget && onClose()}
	>
		<div
			transition:scale={{ duration: 180, start: 0.96 }}
			class="relative max-w-3xl w-full bg-[var(--paper)] border border-[var(--line)] rounded-[20px] overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[88vh]"
		>
			<div class="relative w-full md:w-1/2 aspect-4/3 md:aspect-auto overflow-hidden bg-[#141418] flex items-center justify-center p-5">
				<img
					src={credential.image}
					alt={credential.title}
					width="640"
					height="480"
					class="max-w-full max-h-full object-contain rounded-[10px] select-none"
				/>
			</div>

			<div class="p-6 flex-1 flex flex-col justify-between overflow-y-auto">
				<div class="space-y-4">
					<div class="flex items-start justify-between gap-3">
						<div>
							<span class="mono-label text-[11px] text-[var(--accent)]">
								{credential.category === 'pkl'
									? 'Internship'
									: credential.category === 'award'
										? 'Award'
										: 'Certificate'}
							</span>
							<h3 class="text-xl font-semibold text-[var(--ink)] leading-snug mt-1">
								{credential.title}
							</h3>
						</div>
						<button
							type="button"
							onclick={onClose}
							class="mono-label px-2.5 py-1 rounded-full border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
							aria-label="Close"
						>
							✕
						</button>
					</div>

					<div class="grid grid-cols-2 gap-4 py-3 border-y border-[var(--line)] text-xs">
						<div>
							<span class="mono-label text-[10px] text-[var(--muted)] block mb-1">Issuer</span>
							<span class="text-[var(--ink)] font-medium text-sm">{credential.issuer}</span>
						</div>
						<div>
							<span class="mono-label text-[10px] text-[var(--muted)] block mb-1">Issued</span>
							<span class="text-[var(--ink)] font-mono text-sm">{credential.date}</span>
						</div>
					</div>

					<p class="text-sm text-[var(--muted)] leading-relaxed">
						{credential.description || 'No description provided.'}
					</p>
				</div>

				<div class="pt-5 mt-5 border-t border-[var(--line)] flex justify-end">
					<button
						type="button"
						onclick={onClose}
						class="mono-label px-5 py-2.5 rounded-full bg-[var(--ink)] text-[var(--paper)] hover:bg-[var(--lime)] hover:text-[var(--ink)] transition-colors cursor-pointer"
					>
						Close
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

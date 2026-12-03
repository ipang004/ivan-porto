<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import * as Sheet from '$lib/components/ui/sheet';
	import type { NavItem, Profile } from '$lib/types/portfolio';

	let {
		activeSection,
		items,
		profile,
		onNavigate
	}: {
		activeSection: string;
		items: NavItem[];
		profile: Profile;
		onNavigate: (id: string) => void;
	} = $props();

	let sheetOpen = $state(false);

	function navigateTo(id: string) {
		onNavigate(id);
		sheetOpen = false;
	}
</script>

<header class="sticky top-0 inset-x-0 z-50 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md">
	<nav class="max-w-5xl mx-auto flex items-center justify-between h-14 px-4 sm:px-6">
		<button
			onclick={() => navigateTo('about')}
			class="text-sm font-semibold tracking-tight text-zinc-900 hover:text-black transition-colors cursor-pointer"
		>
			{profile.name}
		</button>

		<div class="hidden sm:flex items-center gap-1">
			{#each items as item (item.id)}
				<button
					onclick={() => navigateTo(item.id)}
					class="text-xs px-3 py-1.5 rounded-md transition-colors cursor-pointer
						{activeSection === item.id
						? 'text-zinc-900 bg-zinc-200/70 font-medium'
						: 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'}"
				>
					{item.label}
				</button>
			{/each}
		</div>

		<div class="sm:hidden">
			<Sheet.Root bind:open={sheetOpen}>
				<Sheet.Trigger>
					{#snippet child({ props }: { props: Record<string, unknown> })}
						<Button {...props} variant="ghost" size="icon" class="text-zinc-600 hover:text-zinc-900">
							<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
								<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>
							</svg>
						</Button>
					{/snippet}
				</Sheet.Trigger>
				<Sheet.Content side="right" class="bg-white border-zinc-200">
					<Sheet.Header>
						<Sheet.Title class="text-zinc-900 text-sm font-semibold">{profile.name}</Sheet.Title>
					</Sheet.Header>
					<div class="flex flex-col gap-1 px-2 mt-4">
						{#each items as item (item.id)}
							<button
								onclick={() => navigateTo(item.id)}
								class="text-sm text-left px-3 py-2 rounded-md transition-colors cursor-pointer
									{activeSection === item.id
									? 'text-zinc-900 bg-zinc-100 font-medium'
									: 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'}"
							>
								{item.label}
							</button>
						{/each}
					</div>
				</Sheet.Content>
			</Sheet.Root>
		</div>
	</nav>
</header>

<script lang="ts">
	import { profile } from '$lib/data';
	const year = new Date().getFullYear();
</script>

<footer class="border-t border-zinc-200/80 bg-white/75 backdrop-blur-md text-zinc-500">
	<div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
		<div class="flex items-center gap-2">
			<span class="font-semibold text-zinc-900">{profile.name}</span>
			<span>·</span>
			<span>{profile.role}</span>
		</div>

		<p>© {year} {profile.name}. All rights reserved.</p>
	</div>
</footer>

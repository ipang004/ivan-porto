<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { reveal } from '$lib/actions/reveal';
	import Lanyard from '$lib/components/lanyard/Lanyard.svelte';
	import Typewriter from '$lib/components/ui/typewriter/Typewriter.svelte';
	import type { Profile } from '$lib/types/portfolio';

	let {
		profile,
		onNavigate
	}: {
		profile: Profile;
		onNavigate: (id: string) => void;
	} = $props();
</script>

<section
	id="about"
	class="relative min-h-[85vh] flex items-center max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-16 overflow-visible"
>
	<div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
		<div use:reveal={{ y: 14 }} class="lg:col-span-6 flex flex-col items-start text-left space-y-6 relative z-20">
			<h1 class="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.1] text-zinc-900">
				Hi, I'm <br />
				<span class="whitespace-nowrap text-shimmer">
					{profile.name}.
				</span>
			</h1>

			<p class="text-xl sm:text-2xl font-medium text-zinc-800 tracking-tight min-h-[2rem] whitespace-nowrap">
				I build
				<Typewriter
					class="text-indigo-600"
					words={['clean interfaces', 'fast web apps', 'smooth interactions', 'things people enjoy using']}
				/>
			</p>

			<p class="text-base text-zinc-600 leading-relaxed max-w-lg">
				Frontend developer based in {profile.location.split(',')[0]}. I build production web platforms with
				<span class="text-zinc-900 font-medium">{profile.focus}</span>, from academic repositories to
				national education sites, and I enjoy learning new things in web development along the way.
			</p>

			<div class="flex flex-wrap items-center gap-3 pt-1">
				<Button
					onclick={() => onNavigate('projects')}
					class="rounded-lg px-5 py-2.5 h-auto text-sm font-medium bg-zinc-900 text-white hover:bg-black shadow-sm hover:shadow transition-all cursor-pointer"
				>
					View Projects →
				</Button>
				<Button
					onclick={() => onNavigate('contact')}
					variant="outline"
					class="rounded-lg px-5 py-2.5 h-auto text-sm font-medium border-zinc-300 bg-white/85 backdrop-blur-sm text-zinc-800 hover:bg-white hover:text-black shadow-2xs transition-all cursor-pointer"
				>
					Get in Touch
				</Button>
			</div>

			<button
				type="button"
				onclick={() => onNavigate('stack')}
				class="group hidden sm:inline-flex items-center gap-3 mt-4 text-xs font-mono text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
				aria-label="Scroll to next section"
			>
				<span class="relative block w-px h-10 bg-zinc-300 overflow-hidden">
					<span class="scroll-cue-dot"></span>
				</span>
				<span>Scroll to explore</span>
			</button>
		</div>

		<!-- Expanded Canvas Wrapper so Lanyard can swing freely left/right without clipping -->
		<div use:reveal={{ delay: 80, y: 10 }} class="lg:col-span-6 flex justify-center items-start relative z-10 overflow-visible">
			<div class="w-full max-w-[380px] sm:max-w-[460px] lg:max-w-none lg:w-[155%] lg:-mx-[27.5%] relative -mt-12 lg:-mt-28">
				<Lanyard />
			</div>
		</div>
	</div>
</section>

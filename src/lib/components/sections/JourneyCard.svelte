<script lang="ts">
	import { reveal } from '$lib/actions/reveal';
	import type { Milestone } from '$lib/types/portfolio';

	let { milestone, index = 0 }: { milestone: Milestone; index?: number } = $props();

	let isFlipped = $state(false);

	function toggleFlip() {
		isFlipped = !isFlipped;
	}
</script>

<div
	use:reveal={{ delay: index * 80, y: 18 }}
	class="group/row relative flex items-start
		{index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}"
>
	<!-- Symmetrical Timeline Node Dot (aligned cleanly with card header) -->
	<div class="absolute left-4 -translate-x-1/2 md:left-1/2 top-6 z-20 flex items-center justify-center">
		<span
			class="node-pulse w-3 h-3 rounded-full bg-white border-2 border-zinc-900 ring-4 ring-[#f6f6f8] transition-transform duration-300 group-hover/row:scale-125 group-hover/row:border-indigo-600"
			style="animation-delay: {index * 2.8}s;"
		></span>
	</div>

	<!-- Horizontal Connector Line bridging Spine to Card with Branching Pulse -->
	<div
		class="hidden md:block absolute top-[29px] h-[2px] w-10 bg-zinc-200 z-10 overflow-hidden
			{index % 2 === 0 ? 'left-1/2' : 'right-1/2'}"
		aria-hidden="true"
	>
		<div
			class="connector-pulse {index % 2 === 0 ? '' : 'connector-pulse-left'}"
			style="animation-delay: {index * 2.8}s;"
		></div>
	</div>
	<div
		class="md:hidden absolute top-[29px] left-4 h-[2px] w-7 bg-zinc-200 z-10 overflow-hidden"
		aria-hidden="true"
	>
		<div class="connector-pulse" style="animation-delay: {index * 2.8}s;"></div>
	</div>

	<div class="hidden md:block md:w-1/2"></div>

	<div class="w-full pl-11 md:pl-0 md:w-1/2 {index % 2 === 0 ? 'md:pl-10' : 'md:pr-10'}">
		<div
			class="flip-wrapper"
			role="button"
			tabindex="0"
			onclick={toggleFlip}
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					toggleFlip();
				}
			}}
		>
			<div class="flip-inner" class:is-flipped={isFlipped}>
				<div
					class="flip-front group relative bg-white/85 backdrop-blur-md border border-zinc-200/90 shadow-2xs rounded-xl p-5 sm:p-6 transition-all duration-200 hover:border-zinc-300 hover:shadow-sm"
				>
					<!-- Flowing SVG Border Trace starting from exact connector contact corner -->
					<svg
						class="pointer-events-none absolute -inset-px w-[calc(100%+2px)] h-[calc(100%+2px)] rounded-xl overflow-visible {index % 2 === 1 ? 'md:-scale-x-100' : ''}"
						aria-hidden="true"
					>
						<defs>
							<linearGradient id="border-beam-{index}" x1="0%" y1="0%" x2="100%" y2="100%">
								<stop offset="0%" stop-color="#6366f1" stop-opacity="0.9" />
								<stop offset="50%" stop-color="#18181b" stop-opacity="0.85" />
								<stop offset="100%" stop-color="#6366f1" stop-opacity="0.1" />
							</linearGradient>
						</defs>
						<rect
							x="1"
							y="1"
							width="calc(100% - 2px)"
							height="calc(100% - 2px)"
							rx="12"
							ry="12"
							fill="none"
							stroke="url(#border-beam-{index})"
							stroke-width="1.75"
							stroke-linecap="round"
							pathLength="100"
							class="card-border-beam"
							style="animation-delay: {index * 2.8}s;"
						/>
					</svg>
					<div class="flex items-center justify-between gap-2 mb-3">
						<span class="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
							{milestone.type}
						</span>
						<span class="font-mono text-xs text-zinc-500">{milestone.period}</span>
					</div>

					<h3 class="font-semibold text-base text-zinc-900 leading-snug">
						{milestone.title}
					</h3>
					<p class="text-xs text-zinc-500 mt-0.5">
						{milestone.subtitle} · {milestone.place}
					</p>

					<p class="text-sm text-zinc-600 leading-relaxed mt-3">
						{milestone.description}
					</p>

					<p class="text-[11px] font-mono text-zinc-400 group-hover:text-zinc-700 transition-colors mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
						<span>Click to view photo</span>
						<span>↩</span>
					</p>
				</div>

				<div
					class="flip-back rounded-xl overflow-hidden border border-zinc-200 bg-white shadow-sm flex flex-col md:flex-row h-full"
				>
					<div class="relative w-full md:w-1/2 h-48 md:h-full bg-zinc-100 overflow-hidden shrink-0 border-b md:border-b-0 md:border-r border-zinc-200">
						<img
							src={milestone.photo}
							alt="Photo - {milestone.title}"
							class="w-full h-full object-cover"
							onerror={(e) => {
								const el = e.currentTarget as HTMLImageElement;
								el.style.opacity = '0';
							}}
						/>
					</div>

					<div class="flex flex-col justify-between p-5 flex-1 min-w-0 h-full">
						<div class="space-y-3 my-auto">
							<span class="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
								{milestone.type}
							</span>
							<h3 class="text-base font-semibold text-zinc-900 leading-snug">{milestone.title}</h3>
							<p class="text-xs text-zinc-500">{milestone.place} · {milestone.period}</p>
						</div>

						<div class="flex justify-end mt-4 pt-3 border-t border-zinc-100">
							<button
								type="button"
								class="text-xs px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 transition-colors cursor-pointer"
								onclick={(e) => {
									e.stopPropagation();
									toggleFlip();
								}}
							>
								Back
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.flip-wrapper {
		perspective: 1200px;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.flip-inner {
		position: relative;
		width: 100%;
		transform-style: preserve-3d;
		transition: transform 0.65s cubic-bezier(0.4, 0, 0.2, 1);
	}
	.flip-inner.is-flipped {
		transform: rotateY(-180deg);
	}
	.flip-front {
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}
	.flip-back {
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		transform: rotateY(180deg);
	}
</style>

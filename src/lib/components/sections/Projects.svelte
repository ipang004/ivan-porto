<script lang="ts">
	import { onMount } from 'svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import type { Project } from '$lib/types/portfolio';

	let {
		projects,
		onOpenModal
	}: {
		projects: Project[];
		onOpenModal: (project: Project) => void;
	} = $props();

	let hoveredIndex = $state<number | null>(null);
	let previewEl = $state<HTMLDivElement | null>(null);
	let canFloatPreview = $state(false);

	const hoveredProject = $derived(hoveredIndex !== null ? projects[hoveredIndex] ?? null : null);

	function getInitials(name: string): string {
		return name
			.split(/[\s-]+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0]?.toUpperCase() ?? '')
			.join('');
	}

	onMount(() => {
		const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!fine || reduce) return;

		canFloatPreview = true;

		let targetX = 0;
		let targetY = 0;
		let curX = 0;
		let curY = 0;
		let velX = 0;
		let rafId = 0;
		let hidden = false;

		function onPointerMove(e: PointerEvent) {
			velX = e.clientX - targetX;
			targetX = e.clientX;
			targetY = e.clientY;
		}

		function onVisibilityChange() {
			hidden = document.hidden;
		}

		function loop() {
			if (!hidden && previewEl && hoveredIndex !== null) {
				curX += (targetX - curX) * 0.16;
				curY += (targetY - curY) * 0.16;
				velX *= 0.85;
				const rot = Math.max(-7, Math.min(7, velX * 0.22));
				previewEl.style.transform = `translate3d(${curX + 28}px, ${curY - 120}px, 0) rotate(${rot.toFixed(2)}deg)`;
			}
			rafId = requestAnimationFrame(loop);
		}

		window.addEventListener('pointermove', onPointerMove, { passive: true });
		document.addEventListener('visibilitychange', onVisibilityChange);
		rafId = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	});
</script>

<section id="projects" class="proj-sec">
	<div class="ag-container">
		<SectionHeader
			index="03"
			label="Projects — {projects.length}"
			title={['Selected', 'work.']}
			meta="PRODUCTION INDEX"
		/>

		<!-- Desktop Editorial Index -->
		<div
			class="proj-list"
			role="list"
			class:has-hover={hoveredIndex !== null}
			onpointerleave={() => (hoveredIndex = null)}
		>
			{#each projects as project, i (project.name)}
				<button
					type="button"
					class="proj-row"
					class:active={hoveredIndex === i}
					use:reveal={{ delay: i * 50 }}
					data-cursor="view"
					onpointerenter={() => (hoveredIndex = i)}
					onfocus={() => (hoveredIndex = i)}
					onblur={() => {
						if (hoveredIndex === i) hoveredIndex = null;
					}}
					onclick={() => onOpenModal(project)}
				>
					<span class="proj-idx mono-label">{String(i + 1).padStart(2, '0')}</span>

					<span class="proj-main">
						<span class="proj-title">{project.name}</span>
						<span class="proj-desc">{project.description}</span>
					</span>

					<span class="proj-meta">
						<span class="proj-env mono-label">{project.environment ?? 'Live'}</span>
						<span class="proj-tags">
							{#each project.tags.slice(0, 4) as tag (tag)}
								<span class="proj-chip mono-label">{tag}</span>
							{/each}
						</span>
					</span>

					<span class="proj-arr" aria-hidden="true">&#8599;</span>
				</button>
			{/each}
		</div>

		<!-- Mobile Stacked Cards -->
		<div class="proj-mobile">
			{#each projects as project, i (project.name)}
				<article class="m-card" use:reveal={{ delay: i * 50 }}>
					<button
						type="button"
						class="m-card-btn"
						onclick={() => onOpenModal(project)}
						aria-label="Inspect {project.name}"
					>
						<div class="m-thumb">
							{#if project.image}
								<img
									src={project.image}
									alt="{project.name} preview"
									width="640"
									height="400"
									loading="lazy"
									decoding="async"
								/>
							{:else}
								<div class="thumb-fallback">{getInitials(project.name)}</div>
							{/if}
							<span class="m-badge mono-label">{String(i + 1).padStart(2, '0')} // {project.environment ?? 'Live'}</span>
						</div>

						<div class="m-body">
							<div class="m-top">
								<h3 class="m-title">{project.name}</h3>
								<span class="m-arr" aria-hidden="true">&#8599;</span>
							</div>
							<p class="m-desc">{project.description}</p>
							<div class="proj-tags">
								{#each project.tags as tag (tag)}
									<span class="proj-chip mono-label">{tag}</span>
								{/each}
							</div>
						</div>
					</button>
				</article>
			{/each}
		</div>
	</div>

	{#if canFloatPreview}
		<div
			bind:this={previewEl}
			class="float-preview"
			class:visible={hoveredProject !== null}
			aria-hidden="true"
		>
			{#if hoveredProject}
				<div class="preview-frame">
					{#if hoveredProject.image}
						<img
							src={hoveredProject.image}
							alt=""
							width="340"
							height="212"
							decoding="async"
						/>
					{:else}
						<div class="thumb-fallback">{getInitials(hoveredProject.name)}</div>
					{/if}
					<div class="preview-bar mono-label">
						<span>{hoveredProject.name}</span>
						<span>{hoveredProject.environment ?? 'LIVE'}</span>
					</div>
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.proj-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper-alt);
		border-top: 1px solid var(--line);
		position: relative;
	}
	.proj-list {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--line);
	}
	.proj-row {
		width: 100%;
		display: grid;
		grid-template-columns: 56px minmax(0, 1.6fr) minmax(200px, 0.9fr) 56px;
		align-items: center;
		gap: 24px;
		padding-block: clamp(24px, 3vw, 38px);
		border: 0;
		border-bottom: 1px solid var(--line);
		background: transparent;
		text-align: left;
		color: var(--ink);
		cursor: pointer;
		transition:
			opacity 0.3s ease,
			padding-inline 0.35s var(--ease-enter);
	}
	.proj-list.has-hover .proj-row:not(.active) {
		opacity: 0.35;
	}
	.proj-row:hover,
	.proj-row:focus-visible {
		padding-inline: 12px;
	}
	.proj-idx {
		color: var(--muted);
	}
	.proj-main {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}
	.proj-title {
		font-size: clamp(32px, 4.8vw, 76px);
		line-height: 0.98;
		letter-spacing: -0.04em;
		font-weight: 500;
		color: var(--ink);
		transition: font-weight 0.35s var(--ease-enter);
	}
	.proj-row:hover .proj-title,
	.proj-row:focus-visible .proj-title {
		font-weight: 760;
	}
	.proj-desc {
		font-size: 15px;
		line-height: 1.55;
		color: var(--muted);
		max-width: 60ch;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.proj-meta {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 10px;
	}
	.proj-env {
		color: var(--muted);
		font-size: 11px;
	}
	.proj-tags {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 6px;
	}
	.proj-chip {
		padding: 4px 10px;
		border-radius: 9999px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.6);
		color: var(--ink);
		font-size: 10px;
	}
	.proj-arr {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		border: 1px solid var(--line);
		font-size: 20px;
		color: var(--ink);
		transition:
			background-color 0.3s ease,
			border-color 0.3s ease,
			transform 0.4s var(--ease-enter);
	}
	.proj-row:hover .proj-arr,
	.proj-row:focus-visible .proj-arr {
		background: var(--lime);
		border-color: var(--ink);
		transform: rotate(45deg);
	}

	.float-preview {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 80;
		width: 340px;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.25s ease;
		will-change: transform, opacity;
	}
	.float-preview.visible {
		opacity: 1;
	}
	.preview-frame {
		background: #141418;
		padding: 10px;
		border-radius: 18px;
		box-shadow: 0 32px 60px -20px rgba(10, 5, 60, 0.45);
		overflow: hidden;
	}
	.preview-frame img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border-radius: 10px;
	}
	.preview-bar {
		margin-top: 8px;
		padding: 0 4px;
		display: flex;
		justify-content: space-between;
		gap: 8px;
		font-size: 10px;
		color: var(--lime);
	}
	.thumb-fallback {
		width: 100%;
		aspect-ratio: 16 / 10;
		border-radius: 10px;
		background: linear-gradient(135deg, var(--accent), #141418);
		color: var(--lime);
		display: grid;
		place-items: center;
		font-size: 42px;
		font-weight: 800;
		letter-spacing: -0.04em;
	}

	.proj-mobile {
		display: none;
		flex-direction: column;
		gap: 20px;
	}
	.m-card {
		border-radius: 20px;
		overflow: hidden;
		background: var(--paper);
		border: 1px solid var(--line);
	}
	.m-card-btn {
		width: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		text-align: left;
		cursor: pointer;
		display: block;
	}
	.m-thumb {
		position: relative;
		background: #141418;
	}
	.m-thumb img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
	}
	.m-badge {
		position: absolute;
		top: 12px;
		left: 12px;
		background: rgba(20, 20, 24, 0.86);
		color: var(--lime);
		padding: 4px 10px;
		border-radius: 9999px;
		font-size: 10px;
	}
	.m-body {
		padding: 20px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.m-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.m-title {
		margin: 0;
		font-size: 24px;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--ink);
	}
	.m-arr {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--lime);
		color: var(--ink);
		display: grid;
		place-items: center;
		flex-shrink: 0;
	}
	.m-desc {
		margin: 0;
		font-size: 14px;
		line-height: 1.6;
		color: var(--muted);
	}
	.m-body .proj-tags {
		justify-content: flex-start;
	}

	@media (max-width: 900px) {
		.proj-list,
		.float-preview {
			display: none;
		}
		.proj-mobile {
			display: flex;
		}
	}
</style>

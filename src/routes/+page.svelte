<script lang="ts">
	import Nav from '$lib/components/ui/Nav.svelte';
	import Loader from '$lib/components/ui/Loader.svelte';
	import Footer from '$lib/components/layout/Footer.svelte';
	import SectionDivider from '$lib/components/layout/SectionDivider.svelte';
	import Hero from '$lib/components/hero/Hero.svelte';
	import About from '$lib/components/sections/About.svelte';
	import Stack from '$lib/components/sections/Stack.svelte';
	import ProjectsSection from '$lib/components/sections/ProjectsSection.svelte';
	import CredentialsSection from '$lib/components/sections/CredentialsSection.svelte';
	import JourneySection from '$lib/components/sections/JourneySection.svelte';
	import ContactSection from '$lib/components/sections/ContactSection.svelte';
	import ProjectModal from '$lib/components/modals/ProjectModal.svelte';
	import CredentialModal from '$lib/components/modals/CredentialModal.svelte';
	import { credentials, navItems, profile, projects, stackRow1, stackRow2 } from '$lib/data';
	import type { Credential, Project } from '$lib/types/portfolio';

	let activeSection = $state('about');
	let heroPlay = $state(false);
	let selectedProject = $state<Project | null>(null);
	let modalOpen = $state(false);
	let selectedCredential = $state<Credential | null>(null);

	function openModal(project: Project) {
		selectedProject = project;
		modalOpen = true;
	}

	function scrollTo(id: string) {
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
	}

	$effect(() => {
		const sections = navItems
			.map((item) => document.getElementById(item.id))
			.filter((section): section is HTMLElement => section !== null);

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) activeSection = entry.target.id;
				}
			},
			{ rootMargin: '-40% 0px -55% 0px' }
		);

		sections.forEach((section) => observer.observe(section));
		return () => observer.disconnect();
	});
</script>

<svelte:head>
	<title>{profile.name} — {profile.role}</title>
	<meta
		name="description"
		content="Personal portfolio of {profile.name}, a {profile.role} specializing in {profile.focus}."
	/>
	<meta property="og:title" content="{profile.name} — {profile.role}" />
	<meta
		property="og:description"
		content="Crafting thoughtful web interfaces using {profile.focus}."
	/>
</svelte:head>

<Loader {profile} topTechs={stackRow1} onComplete={() => (heroPlay = true)} />

<Nav {activeSection} items={navItems} {profile} onNavigate={scrollTo} />

<main class="min-h-screen text-[var(--ink)] relative overflow-x-clip" data-hero-play={heroPlay}>
	<Hero {profile} {stackRow1} {stackRow2} play={heroPlay} onNavigate={scrollTo} />

	<About
		{profile}
		projectCount={projects.length}
		stackCount={stackRow1.length + stackRow2.length}
		credentialCount={credentials.length}
	/>

	<Stack coreStack={stackRow1} toolingStack={stackRow2} />

	<ProjectsSection {projects} onOpenModal={openModal} />
	<SectionDivider />

	<CredentialsSection {credentials} onOpenImage={(item) => (selectedCredential = item)} />
	<SectionDivider />

	<JourneySection />
	<SectionDivider />

	<ContactSection />

	{#if selectedProject}
		<ProjectModal project={selectedProject} bind:open={modalOpen} />
	{/if}

	<CredentialModal credential={selectedCredential} onClose={() => (selectedCredential = null)} />
</main>

<Footer />

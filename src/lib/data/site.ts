import type { Credential, NavItem, Profile, Project, SocialLink, TechItem } from '$lib/types/portfolio';

export const profile: Profile = {
	name: 'Ivan Maldini',
	role: 'Frontend Developer',
	focus: 'SvelteKit & TypeScript',
	location: 'Jakarta, ID',
	status: 'work_in_company'
};

export const navItems: NavItem[] = [
	{ id: 'about', label: 'About' },
	{ id: 'stack', label: 'Stack' },
	{ id: 'projects', label: 'Projects' },
	{ id: 'credentials', label: 'Credentials' },
	{ id: 'journey', label: 'Journey' },
	{ id: 'contact', label: 'Contact' }
];

export const stackRow1: TechItem[] = [
	{ name: 'HTML5', slug: 'html' },
	{ name: 'CSS3', slug: 'css' },
	{ name: 'JavaScript', slug: 'js' },
	{ name: 'TypeScript', slug: 'ts' },
	{ name: 'Svelte', slug: 'svelte' },
	{ name: 'Tailwind CSS', slug: 'tailwind' },
	{ name: 'PHP', slug: 'php' },
	{ name: 'Laravel', slug: 'laravel' },
	{ name: 'Node.js', slug: 'nodejs' },
	{ name: 'MySQL', slug: 'mysql' }
];

export const stackRow2: TechItem[] = [
	{ name: 'Git', slug: 'git' },
	{ name: 'GitHub', slug: 'github' },
	{ name: 'Vite', slug: 'vite' },
	{ name: 'pnpm', slug: 'pnpm' },
	{ name: 'VS Code', slug: 'vscode' },
	{ name: 'Postman', slug: 'postman' },
	{ name: 'Vercel', slug: 'vercel' }
];

export const projects: Project[] = [
	{
		name: 'BKKBN - Orang Tua Hebat',
		description:
			'An official parenting education platform by BKKBN that helps parents support early childhood development through practical guidance, interactive learning materials, and expert consultation.',
		detail:
			'An official parenting education platform by BKKBN designed to help Indonesian parents support their children’s growth and development while contributing to stunting prevention. The platform provides access to educational articles, instructional videos, expert consultations, and interactive 3D flipbook guides, making trusted parenting resources more accessible in one place.',
		tags: ['php', 'wordpress', 'javascript', 'tailwind'],
		stackIcons: ['php', 'wordpress', 'javascript', 'tailwind'],
		image: '/projects/bkkbn/cover.webp',
		images: ['/projects/bkkbn/cover.webp'],
		environment: 'Live Site',
		href: 'https://www.orangtuahebat.id/'
	},
	{
		name: 'Yapscholn',
		description:
			'A national academic collaboration platform connecting lecturers, students, researchers, and professionals to support research, publications, and community engagement.',
		detail:
			'An academic collaboration platform that brings together lecturers, students, researchers, and professionals across Indonesia. It supports collaborative research, scientific publications, community engagement programs, academic memberships, and multilingual content to encourage wider collaboration between institutions.',
		tags: ['php', 'wordpress', 'javascript', 'tailwind'],
		stackIcons: ['php', 'wordpress', 'javascript', 'tailwind'],
		image: '/projects/yapscholn/cover.webp',
		images: ['/projects/yapscholn/cover.webp'],
		environment: 'Live Site',
		href: 'https://yapscholn.com/'
	},
	{
		name: 'Cipta Digital Edukasi',
		description:
			'An academic publishing platform that helps readers discover books while supporting authors in publishing their work through an official publisher.',
		detail:
			'An academic publishing platform under Cipta Digital Edukasi that allows readers to explore book collections, read summaries, verify ISBN and intellectual property information, and connect directly with the publisher through WhatsApp for publishing consultations.',
		tags: ['SvelteKit', 'TypeScript', 'Tailwind'],
		stackIcons: ['svelte', 'typescript', 'tailwind'],
		image: '/projects/cideka/cover.webp',
		images: ['/projects/cideka/cover.webp'],
		environment: 'Refactored (Live)',
		href: 'https://cideka.com/'
	},
	{
		name: 'Repository - Multi Brands',
		description:
			'A centralized digital repository for accessing and distributing academic publications across multiple publishing brands under PT Bukuloka Literasi Bangsa.',
		detail:
			'A centralized digital repository that brings together academic publications from multiple publishing brands under PT Bukuloka Literasi Bangsa. It enables lecturers, students, and researchers to search publications, preview PDF documents instantly, and generate citation references automatically for academic use.',
		tags: ['svelte', 'typescript', 'tailwind'],
		stackIcons: ['svelte', 'typescript', 'tailwind'],
		image: '/projects/repository/cover.webp',
		images: ['/projects/repository/cover.webp'],
		environment: 'Live Site',
		href: 'https://books.bukuloka.com/'
	},
	{
		name: 'Yapindo',
		description:
			'Official company and digital publishing platform for PT Yapindo Jaya Abadi showcasing educational services, publications, and institutional solutions.',
		detail:
			'The official web platform for PT Yapindo Jaya Abadi, built to present company profiles, academic publishing programs, educational services, and institutional partnerships with a clean, responsive, and high-performance frontend architecture.',
		tags: ['SvelteKit', 'TypeScript', 'Tailwind'],
		stackIcons: ['svelte', 'typescript', 'tailwind'],
		image: '/projects/yapindo.co.id/cover.webp',
		images: ['/projects/yapindo.co.id/cover.webp'],
		environment: 'Live Site',
		href: 'https://yapindo.co.id/'
	}
];

export const credentials: Credential[] = [
	{
		title: '4th Place — Vocational High School Skills Competition (LKS), Web Technologies',
		issuer: 'West Jakarta Region II',
		date: '2025',
		image: '/certificate/LKS.jpeg',
		category: 'award',
		description:
			"Received the First Honorable Mention (4th Place) at the West Jakarta City-Level Vocational High School Skills Competition (LKS) in the Web Technologies category. The competition evaluated participants' skills in UI/UX design, frontend web development, and responsive backend integration."
	},
	{
		title: 'Internship - Web Developer',
		issuer: 'PT Yapindo Jaya Abadi',
		date: '2026',
		image: '/certificate/PKL.png',
		category: 'pkl',
		description:
			'Completed a web development internship at PT Yapindo Jaya Abadi. Contributed to the development of web applications by fixing UI issues, implementing frontend features, creating interface designs in Figma, and supporting content and data management. Collaborated with the development team while following industry-standard development practices.'
	}
];

export const socialLinks: SocialLink[] = [
	{ label: 'Email', href: 'mailto:imaldini328@gmail.com', icon: 'logos:google-gmail', external: false },
	{ label: 'GitHub', href: 'https://github.com/ipang004', icon: 'line-md:github-loop', external: true },
	{ label: 'LinkedIn', href: 'https://linkedin.com/in/ivan-maldini', icon: 'selfhst:linkedin', external: true },
	{ label: 'Instagram', href: 'https://www.instagram.com/vmald_/', icon: 'skill-icons:instagram', external: true }
];

export function getSkillIconUrl(slugs: string | string[], theme: 'light' | 'dark' = 'light'): string {
	const list = Array.isArray(slugs) ? slugs.join(',') : slugs;
	return `https://skillicons.dev/icons?i=${list}&theme=${theme}`;
}

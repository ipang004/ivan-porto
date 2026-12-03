export type Profile = {
	name: string;
	role: string;
	focus: string;
	location: string;
	status: string;
};

export type Project = {
	name: string;
	description: string;
	detail?: string;
	tags: string[];
	stackIcons: string[];
	image?: string;
	images?: string[];
	environment?: string;
	href: string;
};

export type TechItem = {
	name: string;
	slug: string;
};

export type NavItem = {
	id: string;
	label: string;
};

export type Credential = {
	title: string;
	issuer: string;
	date: string;
	image: string;
	category: 'award' | 'certificate' | 'pkl';
	description?: string;
};

export type MilestoneType = 'education' | 'internship' | 'work';

export interface Milestone {
	type: MilestoneType;
	title: string;
	subtitle: string;
	place: string;
	period: string;
	description: string;
	photo: string;
	backDesc: string;
}

export type SocialLink = {
	label: string;
	href: string;
	icon: string;
	external?: boolean;
};

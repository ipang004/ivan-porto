import type { Milestone } from '$lib/types/portfolio';

export interface JourneyPhoto {
	src: string;
	alt: string;
	caption: string;
	focalPoint?: string;
	width?: number;
	height?: number;
}

export type JourneyCardInput = Milestone & {
	photos?: Array<
		string | { src: string; alt?: string; caption?: string; focalPoint?: string; width?: number; height?: number }
	>;
	skills?: string[];
	tags?: string[];
};

export interface PeriodMeta {
	year: string;
	status: 'in_progress' | 'completed' | null;
	duration: string | null;
	datetime: string | null;
}

export interface TypeBadgeStyle {
	label: string;
	variant: 'indigo' | 'lime' | 'ink' | 'neutral';
}

const MONTHS: Record<string, number> = {
	jan: 0,
	january: 0,
	feb: 1,
	february: 1,
	mar: 2,
	march: 2,
	apr: 3,
	april: 3,
	may: 4,
	jun: 5,
	june: 5,
	jul: 6,
	july: 6,
	aug: 7,
	august: 7,
	sep: 8,
	sept: 8,
	september: 8,
	oct: 9,
	october: 9,
	nov: 10,
	november: 10,
	dec: 11,
	december: 11
};

/** Known intrinsic dimensions for bundled journey photos to prevent CLS before load. */
const KNOWN_DIMENSIONS: Record<string, { width: number; height: number }> = {
	'/photos/education.jpeg': { width: 1280, height: 1162 },
	'/certificate/PKL.png': { width: 837, height: 589 },
	'/photos/work.jpeg': { width: 1280, height: 1053 },
	'/certificate/LKS.jpeg': { width: 1280, height: 960 },
	'/photos/ivan-portrait.jpg': { width: 800, height: 1000 }
};

export function extractYear(period: string): string {
	const match = period.match(/\b(19|20)\d{2}\b/);
	return match ? match[0] : period.slice(0, 4);
}

interface ParsedDate {
	year: number;
	month: number; // 0-11
	hasMonth: boolean;
}

function parseDatePart(raw: string): ParsedDate | 'present' | null {
	const s = raw.trim().toLowerCase();
	if (!s) return null;
	if (/^(present|now|current|ongoing)$/.test(s)) {
		return 'present';
	}
	const yearMatch = s.match(/\b((?:19|20)\d{2})\b/);
	if (!yearMatch) return null;
	const year = Number(yearMatch[1]);

	const wordMatch = s.match(/[a-z]+/g);
	if (wordMatch) {
		for (const w of wordMatch) {
			if (w in MONTHS) {
				return { year, month: MONTHS[w], hasMonth: true };
			}
		}
	}
	return { year, month: 0, hasMonth: false };
}

function formatIso(d: ParsedDate): string {
	if (!d.hasMonth) return String(d.year);
	return `${d.year}-${String(d.month + 1).padStart(2, '0')}`;
}

function formatDuration(start: ParsedDate, end: ParsedDate): string | null {
	const totalMonths = (end.year - start.year) * 12 + (end.month - start.month) + 1;
	if (totalMonths <= 0) return null;
	if (totalMonths < 12) {
		return totalMonths === 1 ? '1 MO' : `${totalMonths} MOS`;
	}
	const years = Math.floor(totalMonths / 12);
	const remMonths = totalMonths % 12;
	if (remMonths === 0 || totalMonths >= 24) {
		const rounded = Math.round(totalMonths / 12);
		return rounded === 1 ? '1 YR' : `${rounded} YRS`;
	}
	return `${years} YR ${remMonths} MOS`;
}

export function parsePeriodMeta(period: string, now = new Date()): PeriodMeta {
	const year = extractYear(period);
	const parts = period.split(/\s*(?:—|–|-|to)\s*/i).filter(Boolean);
	if (parts.length === 0) {
		return { year, status: null, duration: null, datetime: null };
	}

	const start = parseDatePart(parts[0]);
	const end = parts.length > 1 ? parseDatePart(parts[parts.length - 1]) : null;

	const nowDate: ParsedDate = {
		year: now.getFullYear(),
		month: now.getMonth(),
		hasMonth: true
	};

	let status: 'in_progress' | 'completed' | null = null;
	let duration: string | null = null;
	let datetime: string | null = null;

	if (start && start !== 'present') {
		datetime = formatIso(start);
		if (end === 'present') {
			status = 'in_progress';
			const startStamp = start.year * 12 + start.month;
			const nowStamp = nowDate.year * 12 + nowDate.month;
			if (nowStamp >= startStamp) {
				duration = formatDuration(start, nowDate);
			}
		} else if (end) {
			datetime = `${formatIso(start)}/${formatIso(end)}`;
			const endStamp = end.year * 12 + (end.hasMonth ? end.month : 11);
			const nowStamp = nowDate.year * 12 + nowDate.month;
			status = endStamp > nowStamp ? 'in_progress' : 'completed';
			duration = formatDuration(start, end);
		} else {
			const startStamp = start.year * 12 + (start.hasMonth ? start.month : 11);
			const nowStamp = nowDate.year * 12 + nowDate.month;
			status = startStamp > nowStamp ? 'in_progress' : 'completed';
		}
	}

	return { year, status, duration, datetime };
}

export function resolveTypeBadge(type: string | undefined): TypeBadgeStyle {
	const normalized = (type ?? '').trim().toLowerCase();
	if (normalized === 'education') {
		return { label: 'EDUCATION', variant: 'indigo' };
	}
	if (normalized === 'work') {
		return { label: 'WORK', variant: 'lime' };
	}
	if (normalized === 'internship') {
		return { label: 'INTERNSHIP', variant: 'lime' };
	}
	if (normalized === 'award' || normalized === 'achievement') {
		return { label: normalized.toUpperCase(), variant: 'ink' };
	}
	return {
		label: normalized ? normalized.toUpperCase() : 'RECORD',
		variant: 'neutral'
	};
}

export function formatRecordCode(period: string, index: number): string {
	const year = extractYear(period) || '0000';
	const seq = String(index + 1).padStart(2, '0');
	return `REC // JRN-${year}-${seq}`;
}

export function normalizePhotos(item: JourneyCardInput): JourneyPhoto[] {
	const fallbackCaption = item.backDesc?.trim() || item.title;
	const list: JourneyPhoto[] = [];

	if (Array.isArray(item.photos) && item.photos.length > 0) {
		for (const entry of item.photos) {
			if (typeof entry === 'string') {
				const trimmed = entry.trim();
				if (!trimmed) continue;
				const known = KNOWN_DIMENSIONS[trimmed];
				list.push({
					src: trimmed,
					alt: fallbackCaption,
					caption: fallbackCaption,
					width: known?.width,
					height: known?.height
				});
			} else if (entry && entry.src?.trim()) {
				const src = entry.src.trim();
				const known = KNOWN_DIMENSIONS[src];
				list.push({
					src,
					alt: entry.alt?.trim() || entry.caption?.trim() || fallbackCaption,
					caption: entry.caption?.trim() || entry.alt?.trim() || fallbackCaption,
					focalPoint: entry.focalPoint,
					width: entry.width ?? known?.width,
					height: entry.height ?? known?.height
				});
			}
		}
		return list;
	}

	const single = item.photo?.trim();
	if (single) {
		const known = KNOWN_DIMENSIONS[single];
		list.push({
			src: single,
			alt: fallbackCaption,
			caption: fallbackCaption,
			width: known?.width,
			height: known?.height
		});
	}

	return list;
}

export function extractChips(item: JourneyCardInput): string[] {
	const chips = item.skills ?? item.tags;
	if (!Array.isArray(chips)) return [];
	return chips.map((c) => c.trim()).filter(Boolean);
}

export function splitTitleLines(title: string): string[] {
	const trimmed = title.trim();
	if (!trimmed) return [''];
	const words = trimmed.split(/\s+/);
	if (words.length <= 2) return [trimmed];
	const mid = Math.ceil(words.length / 2);
	return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export interface RopePoint {
	x: number;
	y: number;
	ox: number;
	oy: number;
}

export interface Vec2 {
	x: number;
	y: number;
}

export interface RopeOptions {
	count?: number;
	segmentLength?: number;
	damping?: number;
	gravity?: number;
	weights?: number[];
	iterations?: number;
	dropOffset?: number;
	dropDurationMs?: number;
	arrivalKick?: number;
	dragLerp?: number;
	dragClampRatio?: number;
}

export interface Rope {
	readonly points: readonly RopePoint[];
	readonly active: boolean;
	readonly dragging: boolean;
	setPin(x: number, y: number): void;
	setSegmentLength(length: number): void;
	startDrop(anchorX: number, anchorY: number, ropeLen: number, now: number): void;
	setStaticHanging(anchorX: number, anchorY: number, ropeLen: number): void;
	reset(): void;
	startDrag(target: Vec2): void;
	drag(target: Vec2): void;
	endDrag(): void;
	poke(x: number, y: number, vx: number, vy: number, radius?: number): void;
	nudgeEnd(vx: number): void;
	step(now: number): void;
	getEndAngleDeg(): number;
}

function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, v));
}

export function createRope(opts: RopeOptions = {}): Rope {
	const count = opts.count ?? 11;
	const damping = opts.damping ?? 0.996;
	const gravity = opts.gravity ?? 0.6;
	const iterations = opts.iterations ?? 14;
	const dropOffset = opts.dropOffset ?? 480;
	const dropDurationMs = opts.dropDurationMs ?? 950;
	const arrivalKick = opts.arrivalKick ?? 7;
	const dragLerp = opts.dragLerp ?? 0.45;
	const dragClampRatio = opts.dragClampRatio ?? 0.97;

	const weights =
		opts.weights && opts.weights.length === count
			? [...opts.weights]
			: Array.from({ length: count }, (_, i) => (i === 0 ? 0 : i === count - 1 ? 9 : 1));

	let segmentLength = opts.segmentLength ?? 30;
	let anchorX = 0;
	let anchorY = 0;
	let active = false;
	let dropStartMs = 0;
	let dropAnimating = false;
	let dragging = false;
	let dragTarget: Vec2 = { x: 0, y: 0 };

	const pts: RopePoint[] = Array.from({ length: count }, () => ({
		x: 0,
		y: 0,
		ox: 0,
		oy: 0
	}));

	function setPin(x: number, y: number): void {
		anchorX = x;
		anchorY = y;
	}

	function setSegmentLength(length: number): void {
		segmentLength = length;
	}

	function startDrop(ax: number, ay: number, ropeLen: number, now: number): void {
		anchorX = ax;
		anchorY = ay;
		segmentLength = ropeLen / (count - 1);
		dropStartMs = now;
		dropAnimating = true;
		active = true;
		const y0 = ay - (ropeLen + dropOffset);
		for (let i = 0; i < count; i++) {
			pts[i].x = ax;
			pts[i].ox = ax;
			pts[i].y = y0 + i * segmentLength;
			pts[i].oy = y0 + i * segmentLength;
		}
		pts[count - 1].ox -= arrivalKick;
	}

	function setStaticHanging(ax: number, ay: number, ropeLen: number): void {
		anchorX = ax;
		anchorY = ay;
		segmentLength = ropeLen / (count - 1);
		dropAnimating = false;
		active = true;
		for (let i = 0; i < count; i++) {
			pts[i].x = ax;
			pts[i].ox = ax;
			pts[i].y = ay + i * segmentLength;
			pts[i].oy = ay + i * segmentLength;
		}
	}

	function reset(): void {
		active = false;
		dropAnimating = false;
		dragging = false;
	}

	function startDrag(target: Vec2): void {
		dragging = true;
		dragTarget = { x: target.x, y: target.y };
	}

	function drag(target: Vec2): void {
		if (!dragging) return;
		dragTarget = { x: target.x, y: target.y };
	}

	function endDrag(): void {
		dragging = false;
	}

	function poke(x: number, y: number, vx: number, vy: number, radius = 46): void {
		if (!active || dragging) return;
		const cvx = clamp(vx, -30, 30);
		const cvy = clamp(vy, -30, 30);
		for (let i = 1; i < count; i++) {
			const q = pts[i];
			if (Math.hypot(q.x - x, q.y - y) < radius) {
				q.ox -= cvx * 0.2;
				q.oy -= cvy * 0.1;
			}
		}
	}

	function nudgeEnd(vx: number): void {
		if (!active || dragging) return;
		pts[count - 1].ox -= clamp(vx, -30, 30) * 0.05;
	}

	function step(now: number): void {
		if (!active) return;

		let pinY = anchorY;
		if (dropAnimating) {
			const t = (now - dropStartMs) / dropDurationMs;
			if (t < 1) {
				const totalLen = segmentLength * (count - 1);
				pinY = anchorY - (1 - t) ** 3 * (totalLen + dropOffset);
			} else {
				dropAnimating = false;
			}
		}

		for (let i = 1; i < count; i++) {
			const p = pts[i];
			const vx = (p.x - p.ox) * damping;
			const vy = (p.y - p.oy) * damping;
			p.ox = p.x;
			p.oy = p.y;
			p.x += vx;
			p.y += vy + gravity;
		}

		pts[0].x = pts[0].ox = anchorX;
		pts[0].y = pts[0].oy = pinY;

		if (dragging) {
			const maxRadius = segmentLength * (count - 1) * dragClampRatio;
			const dx = dragTarget.x - anchorX;
			const dy = dragTarget.y - anchorY;
			const dist = Math.hypot(dx, dy);
			const k = dist > maxRadius ? maxRadius / dist : 1;
			const end = pts[count - 1];
			end.x = lerp(end.x, anchorX + dx * k, dragLerp);
			end.y = lerp(end.y, anchorY + dy * k, dragLerp);
		}

		for (let it = 0; it < iterations; it++) {
			for (let i = 0; i < count - 1; i++) {
				const a = pts[i];
				const b = pts[i + 1];
				const dx = b.x - a.x;
				const dy = b.y - a.y;
				const dist = Math.hypot(dx, dy) || 1e-4;
				const diff = (dist - segmentLength) / dist;
				const wa = weights[i];
				const wb = weights[i + 1];
				const tot = wa + wb;
				if (tot === 0) continue;
				if (wa) {
					a.x += (dx * diff * wa) / tot;
					a.y += (dy * diff * wa) / tot;
				}
				if (wb) {
					b.x -= (dx * diff * wb) / tot;
					b.y -= (dy * diff * wb) / tot;
				}
			}
			pts[0].x = anchorX;
			pts[0].y = pinY;
		}
	}

	function getEndAngleDeg(): number {
		const end = pts[count - 1];
		const upper = pts[Math.max(0, count - 3)];
		return (Math.atan2(-(end.x - upper.x), end.y - upper.y) * 180) / Math.PI;
	}

	return {
		get points() {
			return pts;
		},
		get active() {
			return active;
		},
		get dragging() {
			return dragging;
		},
		setPin,
		setSegmentLength,
		startDrop,
		setStaticHanging,
		reset,
		startDrag,
		drag,
		endDrag,
		poke,
		nudgeEnd,
		step,
		getEndAngleDeg
	};
}

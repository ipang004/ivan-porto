import { describe, expect, it } from 'vitest';
import { createRope } from './rope';

describe('createRope', () => {
	it('initializes with 11 points and drops smoothly toward anchor', () => {
		const rope = createRope();
		expect(rope.points).toHaveLength(11);
		expect(rope.active).toBe(false);

		rope.startDrop(500, 0, 250, 0);
		expect(rope.active).toBe(true);
		expect(rope.points[0].y).toBeLessThan(0);

		for (let t = 16.667; t <= 1200; t += 16.667) {
			rope.step(t);
		}
		expect(rope.points[0].x).toBe(500);
		expect(rope.points[0].y).toBe(0);
		expect(rope.points[10].y).toBeGreaterThan(200);
	});

	it('clamps drag distance to 97% of total rope length', () => {
		const rope = createRope();
		rope.setStaticHanging(500, 0, 200);
		rope.startDrag({ x: 1500, y: 1500 });
		for (let i = 0; i < 40; i++) {
			rope.step(i * 16.667);
		}
		const end = rope.points[10];
		const dist = Math.hypot(end.x - 500, end.y);
		expect(dist).toBeLessThanOrEqual(205);
	});

	it('supports poke impulse without throwing', () => {
		const rope = createRope();
		rope.setStaticHanging(400, 0, 200);
		const beforeOx = rope.points[5].ox;
		rope.poke(400, 100, 20, 0);
		expect(rope.points[5].ox).toBeLessThan(beforeOx);
	});
});

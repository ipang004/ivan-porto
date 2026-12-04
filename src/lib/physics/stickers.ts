import type MatterNS from 'matter-js';

export interface StickerBodyState {
	x: number;
	y: number;
	angle: number;
	w: number;
	h: number;
}

export interface StickerWorldOptions {
	gravityY?: number;
	positionIterations?: number;
	velocityIterations?: number;
}

export interface SpawnStickerOptions {
	id: string;
	x: number;
	y: number;
	width: number;
	height: number;
	restitution?: number;
	friction?: number;
	frictionAir?: number;
	density?: number;
	angle?: number;
	vx?: number;
	vy?: number;
	angularVelocity?: number;
}

export interface StickerWorld {
	setBounds(width: number, height: number, floorOffset?: number): void;
	enableMouse(element: HTMLElement, stiffness?: number): void;
	spawnBody(opts: SpawnStickerOptions): void;
	removeBody(id: string): void;
	clearBodies(): void;
	update(dtMs: number): void;
	getTransform(id: string): StickerBodyState | null;
	destroy(): void;
}

interface InternalSticker {
	body: MatterNS.Body;
	w: number;
	h: number;
}

export async function createStickerWorld(
	options: StickerWorldOptions = {}
): Promise<StickerWorld> {
	const mod = await import('matter-js');
	const Matter: typeof MatterNS =
		'default' in mod && mod.default ? (mod.default as unknown as typeof MatterNS) : mod;

	const { Engine, Bodies, Composite, Mouse, MouseConstraint, Body } = Matter;

	const engine = Engine.create({
		gravity: { x: 0, y: options.gravityY ?? 1.1, scale: 0.001 },
		positionIterations: options.positionIterations ?? 8,
		velocityIterations: options.velocityIterations ?? 6
	});

	let walls: MatterNS.Body[] = [];
	const items = new Map<string, InternalSticker>();
	let mouseConstraint: MatterNS.MouseConstraint | null = null;
	let mouseInstance: MatterNS.Mouse | null = null;

	function setBounds(width: number, height: number, floorOffset = 10): void {
		if (walls.length > 0) {
			for (const wall of walls) {
				Composite.remove(engine.world, wall);
			}
		}
		const floorCenterY = height - floorOffset + 50;
		walls = [
			Bodies.rectangle(width / 2, floorCenterY, Math.max(width * 3, 2000), 100, {
				isStatic: true
			}),
			Bodies.rectangle(-45, height / 2 - 800, 100, 4000, { isStatic: true }),
			Bodies.rectangle(width + 45, height / 2 - 800, 100, 4000, { isStatic: true })
		];
		Composite.add(engine.world, walls);
	}

	function enableMouse(element: HTMLElement, stiffness = 0.22): void {
		if (mouseConstraint) {
			Composite.remove(engine.world, mouseConstraint);
			mouseConstraint = null;
		}
		const mouse = Mouse.create(element);
		const wheelHandler = (mouse as unknown as { mousewheel?: EventListener }).mousewheel;
		if (wheelHandler) {
			for (const evt of ['wheel', 'mousewheel', 'DOMMouseScroll']) {
				mouse.element.removeEventListener(evt, wheelHandler);
			}
		}
		mouseInstance = mouse;
		mouseConstraint = MouseConstraint.create(engine, {
			mouse,
			constraint: {
				stiffness,
				render: { visible: false }
			}
		});
		Composite.add(engine.world, mouseConstraint);
	}

	function spawnBody(opts: SpawnStickerOptions): void {
		removeBody(opts.id);
		const radius = Math.max(1, opts.height / 2 - 1);
		const body = Bodies.rectangle(opts.x, opts.y, opts.width, opts.height, {
			chamfer: { radius },
			restitution: opts.restitution ?? 0.38,
			friction: opts.friction ?? 0.35,
			frictionAir: opts.frictionAir ?? 0.012,
			density: opts.density ?? 0.0022
		});
		Body.setAngle(body, opts.angle ?? (Math.random() - 0.5) * 1.1);
		Body.setVelocity(body, {
			x: opts.vx ?? (Math.random() - 0.5) * 5,
			y: opts.vy ?? 0
		});
		Body.setAngularVelocity(body, opts.angularVelocity ?? (Math.random() - 0.5) * 0.12);
		Composite.add(engine.world, body);
		items.set(opts.id, { body, w: opts.width, h: opts.height });
	}

	function removeBody(id: string): void {
		const existing = items.get(id);
		if (existing) {
			Composite.remove(engine.world, existing.body);
			items.delete(id);
		}
	}

	function clearBodies(): void {
		for (const [, item] of items) {
			Composite.remove(engine.world, item.body);
		}
		items.clear();
	}

	function update(dtMs: number): void {
		Engine.update(engine, dtMs);
	}

	function getTransform(id: string): StickerBodyState | null {
		const item = items.get(id);
		if (!item) return null;
		return {
			x: item.body.position.x - item.w / 2,
			y: item.body.position.y - item.h / 2,
			angle: item.body.angle,
			w: item.w,
			h: item.h
		};
	}

	function destroy(): void {
		if (mouseInstance) {
			Mouse.clearSourceEvents(mouseInstance);
			mouseInstance = null;
		}
		mouseConstraint = null;
		items.clear();
		walls = [];
		Composite.clear(engine.world, false);
		Engine.clear(engine);
	}

	return {
		setBounds,
		enableMouse,
		spawnBody,
		removeBody,
		clearBodies,
		update,
		getTransform,
		destroy
	};
}

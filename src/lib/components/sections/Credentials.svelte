<script lang="ts">
	import { onDestroy } from 'svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { tilt } from '$lib/actions/tilt';
	import { magnetic } from '$lib/actions/magnetic';
	import type { Credential } from '$lib/types/portfolio';

	type ScanPhase = 'idle' | 'locking' | 'sweeping' | 'granted' | 'verified';

	let {
		credentials,
		onOpenImage
	}: {
		credentials: Credential[];
		onOpenImage: (item: Credential) => void;
	} = $props();

	// Start empty (null) until the user drags or taps a pass to scan
	let activeIndex = $state<number | null>(null);
	let flippedMap = $state<Record<number, boolean>>({});

	// Scan & sensor state
	let scanPhase = $state<ScanPhase>('idle');
	let scanningIndex = $state<number | null>(null);
	let verifiedIndex = $state<number | null>(null);
	let isHoveringSensor = $state(false);
	let isSettling = $state(false);
	let scrambleTick = $state(0);

	// Drag & dock state
	let dragIndex = $state<number | null>(null);
	let dragActive = $state(false);
	let dragDocked = $state(false);
	let dragReturning = $state(false);
	let dragDx = $state(0);
	let dragDy = $state(0);
	let dragTilt = $state(0);
	let dragScale = $state(1);

	let dossierEl = $state<HTMLElement | null>(null);
	let sensorEl = $state<HTMLDivElement | null>(null);
	let bayEl = $state<HTMLElement | null>(null);
	let carrierEls = $state<Record<number, HTMLDivElement | null>>({});

	const activeCredential = $derived(
		activeIndex !== null ? (credentials[activeIndex] ?? null) : null
	);
	const tabHighlightIndex = $derived(
		scanPhase === 'locking' || scanPhase === 'sweeping' ? scanningIndex : activeIndex
	);

	const SCRAMBLE_IDS = ['---', 'Reading...', 'Checking...', 'Loading...'];
	const SCRAMBLE_DATES = ['----', '20--', '202-'];
	const SCRAMBLE_ISSUERS = ['---', 'Reading card...', 'Loading details...', 'Almost ready...'];

	const displayRecordId = $derived.by(() => {
		if (scanPhase === 'sweeping') {
			return SCRAMBLE_IDS[scrambleTick % SCRAMBLE_IDS.length];
		}
		if (activeIndex === null || !activeCredential) return '---';
		return formatBadgeId(activeIndex, activeCredential);
	});

	const displayIssued = $derived.by(() => {
		if (scanPhase === 'sweeping') {
			return SCRAMBLE_DATES[scrambleTick % SCRAMBLE_DATES.length];
		}
		if (!activeCredential) return '----';
		return activeCredential.date;
	});

	const displayIssuer = $derived.by(() => {
		if (scanPhase === 'sweeping') {
			return SCRAMBLE_ISSUERS[scrambleTick % SCRAMBLE_ISSUERS.length];
		}
		if (!activeCredential) return 'Select a card';
		return activeCredential.issuer;
	});

	const sensorStatusText = $derived.by(() => {
		if (isHoveringSensor) return 'Release to preview';
		if (scanPhase === 'locking' || scanPhase === 'sweeping') {
			return 'Reading certificate...';
		}
		if ((scanPhase === 'granted' || scanPhase === 'verified') && verifiedIndex !== null) {
			return 'Certificate loaded';
		}
		return 'Drag or click a card to preview';
	});

	// Non-reactive timer / gesture tracking
	let scanToken = 0;
	let scanTimers: ReturnType<typeof setTimeout>[] = [];
	let holdTimer: ReturnType<typeof setTimeout> | null = null;
	let dockReturnTimer: ReturnType<typeof setTimeout> | null = null;
	let returnTimer: ReturnType<typeof setTimeout> | null = null;
	let tiltResetTimer: ReturnType<typeof setTimeout> | null = null;
	let suppressClickResetTimer: ReturnType<typeof setTimeout> | null = null;
	let suppressClickIndex: number | null = null;
	let activeDragCleanup: (() => void) | null = null;

	function prefersReducedMotion(): boolean {
		return (
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		);
	}

	function clearScanTimers() {
		for (const t of scanTimers) clearTimeout(t);
		scanTimers = [];
	}

	function clearHoldTimer() {
		if (holdTimer) {
			clearTimeout(holdTimer);
			holdTimer = null;
		}
	}

	function clearDockAndReturnTimers() {
		if (dockReturnTimer) {
			clearTimeout(dockReturnTimer);
			dockReturnTimer = null;
		}
		if (returnTimer) {
			clearTimeout(returnTimer);
			returnTimer = null;
		}
	}

	function releaseCardToHook(animate = true) {
		clearDockAndReturnTimers();
		dragActive = false;
		dragDocked = false;
		dragTilt = 0;
		dragScale = 1;
		dragDx = 0;
		dragDy = 0;

		if (animate && !prefersReducedMotion() && dragIndex !== null) {
			dragReturning = true;
			returnTimer = setTimeout(() => {
				dragReturning = false;
				if (!dragActive && !dragDocked) {
					dragIndex = null;
				}
			}, 540);
		} else {
			dragReturning = false;
			dragIndex = null;
		}
	}

	function runScanSequence(targetIndex: number, options: { fromDock?: boolean } = {}) {
		if (targetIndex < 0 || targetIndex >= credentials.length) return;

		if (!options.fromDock && dragDocked) {
			releaseCardToHook(true);
		}

		scanToken += 1;
		const token = scanToken;
		clearScanTimers();

		scanningIndex = targetIndex;

		if (prefersReducedMotion()) {
			activeIndex = targetIndex;
			verifiedIndex = targetIndex;
			scanPhase = 'verified';
			isSettling = false;
			if (options.fromDock) {
				releaseCardToHook(false);
			}
			return;
		}

		// Phase 1: Sensor Lock (0-150ms)
		scanPhase = 'locking';
		isSettling = false;
		scrambleTick = 0;

		try {
			if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
				navigator.vibrate(15);
			}
		} catch {
			// Ignore unsupported vibration environments
		}

		// Phase 2: Scanner Sweep (150-450ms) with lightweight discrete scramble steps
		scanTimers.push(
			setTimeout(() => {
				if (token !== scanToken) return;
				scanPhase = 'sweeping';
				scrambleTick = 0;
			}, 150),
			setTimeout(() => {
				if (token === scanToken) scrambleTick = 1;
			}, 225),
			setTimeout(() => {
				if (token === scanToken) scrambleTick = 2;
			}, 300),
			setTimeout(() => {
				if (token === scanToken) scrambleTick = 3;
			}, 375)
		);

		// Phase 3: Access Granted (450-650ms) — reveal certificate & metadata
		scanTimers.push(
			setTimeout(() => {
				if (token !== scanToken) return;
				activeIndex = targetIndex;
				verifiedIndex = targetIndex;
				scanPhase = 'granted';
				isSettling = true;
			}, 450)
		);

		scanTimers.push(
			setTimeout(() => {
				if (token !== scanToken) return;
				scanPhase = 'verified';
				isSettling = false;
			}, 650)
		);

		// If docked on the terminal, hold until data has appeared, then return to hook
		if (options.fromDock) {
			if (dockReturnTimer) clearTimeout(dockReturnTimer);
			dockReturnTimer = setTimeout(() => {
				if (token !== scanToken) return;
				releaseCardToHook(true);
			}, 740);
		}
	}

	function handlePassClick(e: MouseEvent, index: number) {
		// Keyboard activation (Enter / Space) has detail === 0 and must never be suppressed
		if (e.detail !== 0 && suppressClickIndex === index) {
			suppressClickIndex = null;
			return;
		}
		flippedMap[index] = !flippedMap[index];
		runScanSequence(index);
	}

	function flipActiveOnly() {
		if (activeIndex === null) return;
		flippedMap[activeIndex] = !flippedMap[activeIndex];
	}

	function checkSensorHit(clientX: number, clientY: number, index: number): boolean {
		if (!dossierEl) return false;
		const dossierRect = dossierEl.getBoundingClientRect();

		const pointerInsideTerminal =
			clientX >= dossierRect.left &&
			clientX <= dossierRect.right &&
			clientY >= dossierRect.top &&
			clientY <= dossierRect.bottom;
		if (pointerInsideTerminal) return true;

		const cardEl = carrierEls[index];
		const sensorRect = sensorEl?.getBoundingClientRect();
		if (cardEl && sensorRect) {
			const cardRect = cardEl.getBoundingClientRect();
			const pad = 14;
			const overlapsSensor =
				cardRect.right >= sensorRect.left - pad &&
				cardRect.left <= sensorRect.right + pad &&
				cardRect.bottom >= sensorRect.top - pad &&
				cardRect.top <= sensorRect.bottom + pad;
			if (overlapsSensor) return true;
		}

		return false;
	}

	function handlePassPointerDown(e: PointerEvent, index: number) {
		// Let touch devices scroll and tap cleanly without pointer-drag hijacking
		if (e.pointerType === 'touch' || e.button !== 0) return;

		suppressClickIndex = null;
		activeDragCleanup?.();
		clearDockAndReturnTimers();

		const carrierEl = carrierEls[index];
		if (!carrierEl) return;

		const restRect = carrierEl.getBoundingClientRect();
		const restCenterX = restRect.left + restRect.width / 2;
		const restCenterY = restRect.top + restRect.height / 2;

		const startX = e.clientX;
		const startY = e.clientY;
		let lastX = e.clientX;
		let hasMoved = false;
		let wasHoveringSensor = false;

		function dockAndScan() {
			detachListeners();
			clearHoldTimer();
			if (tiltResetTimer) {
				clearTimeout(tiltResetTimer);
				tiltResetTimer = null;
			}
			isHoveringSensor = false;

			if (prefersReducedMotion()) {
				runScanSequence(index, { fromDock: false });
				releaseCardToHook(false);
				return;
			}

			const targetEl = bayEl ?? dossierEl;
			if (targetEl) {
				const targetRect = targetEl.getBoundingClientRect();
				const targetCenterX = targetRect.left + targetRect.width / 2;
				const targetCenterY = targetRect.top + targetRect.height / 2 + 12;
				dragDx = targetCenterX - restCenterX;
				dragDy = targetCenterY - restCenterY;
			}

			dragIndex = index;
			dragActive = false;
			dragDocked = true;
			dragReturning = false;
			dragTilt = 0;
			dragScale = 0.82;

			runScanSequence(index, { fromDock: true });

			if (suppressClickResetTimer) clearTimeout(suppressClickResetTimer);
			suppressClickResetTimer = setTimeout(() => {
				if (suppressClickIndex === index) {
					suppressClickIndex = null;
				}
			}, 120);
		}

		function finishDrag(triggerScanOnDrop: boolean) {
			detachListeners();
			clearHoldTimer();
			if (tiltResetTimer) {
				clearTimeout(tiltResetTimer);
				tiltResetTimer = null;
			}

			const shouldScan = triggerScanOnDrop && wasHoveringSensor;
			isHoveringSensor = false;

			if (hasMoved) {
				if (shouldScan) {
					dockAndScan();
					return;
				}

				releaseCardToHook(true);

				if (suppressClickResetTimer) clearTimeout(suppressClickResetTimer);
				suppressClickResetTimer = setTimeout(() => {
					if (suppressClickIndex === index) {
						suppressClickIndex = null;
					}
				}, 120);
			}
		}

		function onWindowPointerMove(moveEvent: PointerEvent) {
			if (moveEvent.pointerId !== e.pointerId) return;

			const dx = moveEvent.clientX - startX;
			const dy = moveEvent.clientY - startY;

			if (!hasMoved) {
				if (Math.hypot(dx, dy) < 6) return;
				hasMoved = true;
				suppressClickIndex = index;
				clearDockAndReturnTimers();
				dragIndex = index;
				dragActive = true;
				dragDocked = false;
				dragReturning = false;
				dragScale = 1.03;
				dragTilt = 0;
			}

			if (!prefersReducedMotion()) {
				const deltaX = moveEvent.clientX - lastX;
				dragTilt = Math.max(-9, Math.min(9, deltaX * 0.45));
				if (tiltResetTimer) clearTimeout(tiltResetTimer);
				tiltResetTimer = setTimeout(() => {
					if (dragActive && dragIndex === index) {
						dragTilt = 0;
					}
				}, 90);
			}
			lastX = moveEvent.clientX;

			dragDx = dx;
			dragDy = dy;

			const inSensor = checkSensorHit(moveEvent.clientX, moveEvent.clientY, index);
			if (inSensor && !wasHoveringSensor) {
				wasHoveringSensor = true;
				isHoveringSensor = true;
				clearHoldTimer();
				holdTimer = setTimeout(() => {
					if (!dragActive || dragIndex !== index) return;
					wasHoveringSensor = false;
					dockAndScan();
				}, 250);
			} else if (!inSensor && wasHoveringSensor) {
				wasHoveringSensor = false;
				isHoveringSensor = false;
				clearHoldTimer();
			}
		}

		function onWindowPointerUp(upEvent: PointerEvent) {
			if (upEvent.pointerId !== e.pointerId) return;
			finishDrag(true);
		}

		function onWindowPointerCancel(cancelEvent: PointerEvent) {
			if (cancelEvent.pointerId !== e.pointerId) return;
			finishDrag(false);
		}

		function detachListeners() {
			window.removeEventListener('pointermove', onWindowPointerMove);
			window.removeEventListener('pointerup', onWindowPointerUp);
			window.removeEventListener('pointercancel', onWindowPointerCancel);
			if (activeDragCleanup === cleanupAll) {
				activeDragCleanup = null;
			}
		}

		function cleanupAll() {
			detachListeners();
			clearHoldTimer();
			if (tiltResetTimer) {
				clearTimeout(tiltResetTimer);
				tiltResetTimer = null;
			}
			isHoveringSensor = false;
			dragActive = false;
			dragDocked = false;
			dragReturning = false;
			dragIndex = null;
			dragDx = 0;
			dragDy = 0;
			dragTilt = 0;
			dragScale = 1;
		}

		activeDragCleanup = cleanupAll;
		window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
		window.addEventListener('pointerup', onWindowPointerUp);
		window.addEventListener('pointercancel', onWindowPointerCancel);
	}

	onDestroy(() => {
		clearScanTimers();
		clearHoldTimer();
		clearDockAndReturnTimers();
		if (tiltResetTimer) clearTimeout(tiltResetTimer);
		if (suppressClickResetTimer) clearTimeout(suppressClickResetTimer);
		activeDragCleanup?.();
	});

	function formatBadgeId(index: number, item: Credential): string {
		const prefix = item.category.slice(0, 3).toUpperCase();
		return `${prefix}-${item.date}-${String(index + 1).padStart(2, '0')}`;
	}

	function categoryLabel(category: Credential['category']): string {
		if (category === 'pkl') return 'Internship';
		if (category === 'award') return 'Award';
		return 'Certificate';
	}

	function categoryColors(category: Credential['category']): { bg: string; fg: string } {
		if (category === 'award') return { bg: '#4f3cf0', fg: '#ffffff' };
		if (category === 'pkl') return { bg: '#d7ff3f', fg: '#111114' };
		return { bg: '#111114', fg: '#ffffff' };
	}
</script>

<section id="credentials" class="cred-sec" class:is-dragging-any={dragActive}>
	<div class="ag-container">
		<SectionHeader
			index="04"
			label="Credentials"
			title={['Certificates &', 'awards.']}
			meta="{credentials.length} certificates"
		/>

		<div class="cred-stage">
			<!-- Left / Main: Physical Hanging Badge Rail -->
			<div
				class="rail-board"
				class:is-dragging-board={dragActive || dragDocked || dragReturning}
				use:reveal
			>
				<div class="rail-bar" aria-hidden="true">
					<span class="rail-code">Certificates</span>
					<span class="rail-count">
						{activeIndex !== null
							? `Viewing ${activeIndex + 1} of ${credentials.length}`
							: 'Select a card'}
					</span>
				</div>

				<div class="rail-hooks">
					{#each credentials as item, i (item.title)}
						{@const isFlipped = Boolean(flippedMap[i])}
						{@const isSelected = activeIndex === i}
						{@const isDraggingThis = dragActive && dragIndex === i}
						{@const isDockedThis = dragDocked && dragIndex === i}
						{@const isReturningThis = dragReturning && dragIndex === i}
						{@const catColor = categoryColors(item.category)}

						<div
							class="hanger"
							class:is-selected={isSelected}
							class:is-dragging={isDraggingThis}
							class:is-docked={isDockedThis}
							class:is-returning={isReturningThis}
							style:--sway-rest="{i % 2 === 0 ? -1.4 : 1.4}deg"
						>
							<!-- Steel rail clamp + short strap -->
							<div class="clamp-assembly" aria-hidden="true">
								<span class="rail-clamp"></span>
								<span class="short-strap"></span>
								<svg class="metal-clip" viewBox="0 0 24 38">
									<rect x="6" y="0" width="12" height="12" rx="3" fill="#7d8494" />
									<circle cx="12" cy="19" r="6.5" fill="none" stroke="#c8cdd8" stroke-width="2.6" />
									<rect x="8.5" y="23" width="7" height="15" rx="2.5" fill="#9ea5b4" />
								</svg>
							</div>

							<!-- Drag carrier detaches cleanly from the hook and docks on terminal -->
							<div
								class="drag-carrier"
								class:is-dragging={isDraggingThis}
								class:is-docked={isDockedThis}
								class:is-returning={isReturningThis}
								bind:this={carrierEls[i]}
								style:transform={isDraggingThis || isDockedThis
									? `translate3d(${dragDx}px, ${dragDy}px, 0)`
									: 'translate3d(0, 0, 0)'}
							>
								<div
									class="drag-tilt-inner"
									class:is-dragging={isDraggingThis}
									class:is-docked={isDockedThis}
									style:transform={isDraggingThis || isDockedThis
										? `rotate(${dragTilt.toFixed(2)}deg) scale(${dragScale})`
										: 'rotate(0deg) scale(1)'}
								>
									<!-- 3D Tilt + Flip Badge -->
									<div
										class="badge-tilt"
										use:tilt={{ maxDeg: isDraggingThis || isDockedThis ? 0 : 6 }}
									>
										<button
											type="button"
											class="pass-btn"
											class:flipped={isFlipped}
											class:selected={isSelected}
											class:is-dragging={isDraggingThis}
											aria-pressed={isFlipped}
											aria-label="{item.title} by {item.issuer}. {isFlipped ? 'Showing badge back.' : 'Showing badge front.'} Drag to terminal or activate to scan and flip."
											onclick={(e) => handlePassClick(e, i)}
											onpointerdown={(e) => handlePassPointerDown(e, i)}
											data-cursor="drag"
										>
											<span class="pass-slot-tab" aria-hidden="true"></span>

											<span class="pass-flipper">
												<!-- FRONT FACE -->
												<span class="pass-face pass-front">
													<span class="pass-panel">
														<span class="pass-head">
															<span class="pass-index">{item.date}</span>
															<span
																class="cat-pill"
																style:background-color={catColor.bg}
																style:color={catColor.fg}
															>
																{categoryLabel(item.category)}
															</span>
														</span>

														<!-- Embedded certificate preview window -->
														<span class="pass-preview">
															<img
																src={item.image}
																alt="{item.title} preview"
																width="320"
																height="180"
																loading="lazy"
																decoding="async"
																draggable="false"
															/>
														</span>

														<span class="pass-info">
															<span class="pass-title">{item.title}</span>
															<span class="pass-issuer">{item.issuer}</span>
														</span>

														<span class="pass-foot">
															<span class="pass-barcode barcode-strip" aria-hidden="true"></span>
															<span class="pass-foot-row">
																<span>Drag or click to preview</span>
															</span>
														</span>
													</span>
													<span class="holo-sheen" aria-hidden="true"></span>
												</span>

												<!-- BACK FACE (with magnetic stripe) -->
												<span class="pass-face pass-back">
													<span class="mag-stripe" aria-hidden="true"></span>

													<span class="back-body">
														<span class="back-head mono-label">
															<span>Details</span>
															<span class="text-[var(--lime)]">{formatBadgeId(i, item)}</span>
														</span>

														<span class="back-issuer">{item.issuer}</span>
														<span class="back-period mono-label">
															{categoryLabel(item.category)} &mdash; {item.date}
														</span>

														<span class="back-desc">
															{item.description ?? 'Official certificate record.'}
														</span>

														<span class="back-bottom">
															<span class="back-barcode barcode-strip-lime" aria-hidden="true"></span>
															<span class="back-hint">Click to flip back</span>
														</span>
													</span>
												</span>
											</span>
										</button>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Right: Synced Live Verification Dossier -->
			<aside
				class="dossier"
				class:is-drag-target={dragActive}
				class:is-sensor-hover={isHoveringSensor}
				bind:this={dossierEl}
				use:reveal={{ delay: 120 }}
				aria-label="Selected credential dossier"
			>
				<span class="reg-mark tl" aria-hidden="true">+</span>
				<span class="reg-mark tr" aria-hidden="true">+</span>
				<span class="reg-mark bl" aria-hidden="true">+</span>
				<span class="reg-mark br" aria-hidden="true">+</span>

				<div class="dossier-top">
					<span class="dossier-eyebrow">Certificate preview</span>
					<div class="dossier-tabs" role="tablist" aria-label="Select credential">
						{#each credentials as cred, idx (cred.title)}
							<button
								type="button"
								role="tab"
								aria-selected={tabHighlightIndex === idx}
								class="tab-pill mono-label"
								class:active={tabHighlightIndex === idx}
								onclick={() => runScanSequence(idx)}
								data-cursor="link"
							>
								0{idx + 1}
							</button>
						{/each}
					</div>
				</div>

				<!-- Compact RFID / NFC Sensor Zone -->
				<div
					class="sensor-pad"
					class:is-armed={dragActive}
					class:is-hovering={isHoveringSensor}
					class:is-locking={scanPhase === 'locking'}
					class:is-sweeping={scanPhase === 'sweeping'}
					class:is-verified={scanPhase === 'granted' || scanPhase === 'verified'}
					bind:this={sensorEl}
					role="status"
					aria-live="polite"
				>
					<div class="sensor-left">
						<span class="nfc-badge" aria-hidden="true">
							<span class="nfc-pulse-ring"></span>
							<svg class="nfc-icon" viewBox="0 0 24 24" fill="none">
								<rect
									x="4"
									y="6"
									width="16"
									height="12"
									rx="2.5"
									stroke="currentColor"
									stroke-width="1.4"
									opacity="0.45"
								/>
								<circle cx="9.5" cy="12" r="1.4" fill="currentColor" />
								<path
									d="M12.5 9.3a4 4 0 0 1 0 5.4"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="round"
								/>
								<path
									d="M15 7.3a6.8 6.8 0 0 1 0 9.4"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="round"
									opacity="0.75"
								/>
							</svg>
						</span>

						<span class="sensor-status">{sensorStatusText}</span>
					</div>
				</div>

				{#if activeCredential}
					<button
						type="button"
						class="dossier-thumb-btn"
						bind:this={bayEl}
						onclick={() => onOpenImage(activeCredential)}
						aria-label="Open full certificate for {activeCredential.title}"
						data-cursor="view"
					>
						<span class="dossier-tape" aria-hidden="true"></span>
						<span class="dossier-frame" class:is-settling={isSettling}>
							<img
								src={activeCredential.image}
								alt={activeCredential.title}
								width="560"
								height="340"
								loading="lazy"
								decoding="async"
							/>
							{#if scanPhase === 'sweeping'}
								<span class="scan-sweep-track" aria-hidden="true">
									<span class="scan-beam"></span>
								</span>
							{/if}
						</span>
						<span class="zoom-chip">View full size &#8599;</span>
					</button>
				{:else}
					<div
						class="scanner-bay"
						class:is-armed={dragActive}
						class:is-hovering={isHoveringSensor}
						bind:this={bayEl}
					>
						<span class="dossier-tape" aria-hidden="true"></span>
						<div class="scanner-bay-inner">
							<span class="bay-reticle" aria-hidden="true">
								<svg viewBox="0 0 36 36" fill="none">
									<rect
										x="6"
										y="4"
										width="24"
										height="28"
										rx="4"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-dasharray="3 2.5"
									/>
									<circle cx="18" cy="18" r="4" stroke="currentColor" stroke-width="1.5" />
									<path d="M14 9h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
								</svg>
							</span>
							<span class="bay-eyebrow">
								{isHoveringSensor ? 'Release to preview' : 'No certificate selected'}
							</span>
							<p class="bay-title">Drag or click a card to preview</p>
							<p class="bay-sub">
								Drop a card here or click one on the left to view the full certificate and details.
							</p>
						</div>
						{#if scanPhase === 'sweeping'}
							<span class="scan-sweep-track" aria-hidden="true">
								<span class="scan-beam"></span>
							</span>
						{/if}
					</div>
				{/if}

				<div class="dossier-content" class:is-settling={isSettling}>
					<div class="dossier-meta-grid">
						<div class="meta-cell">
							<span class="mono-label meta-k">ID</span>
							<span class="meta-v font-mono" class:is-scrambling={scanPhase === 'sweeping'}>
								{displayRecordId}
							</span>
						</div>
						<div class="meta-cell">
							<span class="mono-label meta-k">Year</span>
							<span class="meta-v font-mono" class:is-scrambling={scanPhase === 'sweeping'}>
								{displayIssued}
							</span>
						</div>
						<div class="meta-cell meta-wide">
							<span class="mono-label meta-k">Issued by</span>
							<span class="meta-v" class:is-scrambling={scanPhase === 'sweeping'}>
								{displayIssuer}
							</span>
						</div>
					</div>

					{#if activeCredential}
						<h3 class="dossier-title">{activeCredential.title}</h3>
						<p class="dossier-desc">
							{activeCredential.description ?? 'Official certificate record.'}
						</p>
					{:else}
						<h3 class="dossier-title is-standby">Select a certificate</h3>
						<p class="dossier-desc">
							Drag a card onto the preview area or click any card on the left to read its details
							and open the full image.
						</p>
					{/if}
				</div>

				<div class="dossier-actions">
					<button
						type="button"
						class="action-primary"
						disabled={!activeCredential}
						use:magnetic
						onclick={() => activeCredential && onOpenImage(activeCredential)}
						data-cursor={activeCredential ? 'link' : undefined}
					>
						<span>{activeCredential ? 'Open Certificate' : 'Select a card first'}</span>
						<span class="arr-dot" aria-hidden="true">&#8599;</span>
					</button>

					<button
						type="button"
						class="action-secondary"
						disabled={activeIndex === null}
						onclick={flipActiveOnly}
						data-cursor={activeIndex !== null ? 'link' : undefined}
					>
						&#8635; {activeIndex !== null && flippedMap[activeIndex] ? 'Show front' : 'Flip card'}
					</button>
				</div>
			</aside>
		</div>
	</div>
</section>

<style>
	.cred-sec {
		padding-block: clamp(110px, 12vw, 160px);
		background: var(--paper);
		border-top: 1px solid var(--line);
	}

	.cred-sec.is-dragging-any {
		user-select: none;
		-webkit-user-select: none;
	}

	.cred-stage {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.85fr);
		gap: clamp(24px, 3.5vw, 44px);
		align-items: start;
	}

	/* ---------- LEFT: PHYSICAL HANGING BADGE RAIL ---------- */
	.rail-board {
		position: relative;
		z-index: 2;
		background: var(--paper-alt);
		border: 1px solid var(--line);
		border-radius: 24px;
		background-image: radial-gradient(rgba(17, 17, 20, 0.08) 1px, transparent 1px);
		background-size: 20px 20px;
	}

	.rail-board.is-dragging-board {
		z-index: 30;
	}

	.rail-bar {
		background: #141418;
		color: var(--paper);
		padding: 16px 24px;
		border-radius: 23px 23px 0 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		border-bottom: 3px solid #2b2b34;
	}

	.rail-code {
		color: rgba(239, 236, 228, 0.92);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.rail-count {
		color: rgba(239, 236, 228, 0.7);
		font-size: 12px;
		font-weight: 500;
	}

	.rail-hooks {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(18px, 2.5vw, 32px);
		padding: 0 clamp(18px, 3vw, 36px) clamp(32px, 4vw, 44px);
		align-items: start;
	}

	.hanger {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		transform-origin: top center;
		transform: rotate(var(--sway-rest, 0deg));
		transition: transform 0.55s cubic-bezier(0.2, 0.9, 0.2, 1);
	}

	.hanger:hover,
	.hanger.is-selected,
	.hanger.is-dragging,
	.hanger.is-docked,
	.hanger.is-returning {
		transform: rotate(0deg);
	}

	.hanger.is-dragging,
	.hanger.is-docked,
	.hanger.is-returning {
		z-index: 40;
	}

	.hanger.is-dragging {
		transition: none;
	}

	.clamp-assembly {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: -14px;
		position: relative;
		z-index: 4;
		pointer-events: none;
	}

	.rail-clamp {
		width: 34px;
		height: 10px;
		background: #272730;
		border-radius: 0 0 6px 6px;
		box-shadow: 0 3px 6px rgba(0, 0, 0, 0.25);
	}

	.short-strap {
		width: 14px;
		height: 28px;
		background: linear-gradient(90deg, #101016, #252530 45%, #101016);
		box-shadow: 0 6px 12px rgba(10, 5, 60, 0.25);
	}

	.metal-clip {
		width: 24px;
		height: 38px;
		margin-top: -3px;
	}

	.drag-carrier {
		width: 100%;
		max-width: 320px;
	}

	.drag-carrier.is-dragging,
	.drag-carrier.is-docked,
	.drag-carrier.is-returning {
		will-change: transform;
	}

	.drag-carrier.is-dragging {
		transition: none;
	}

	.drag-carrier.is-docked {
		transition: transform 0.22s cubic-bezier(0.2, 0.9, 0.2, 1);
	}

	.drag-carrier.is-returning {
		transition: transform 0.52s cubic-bezier(0.22, 1.28, 0.36, 1);
	}

	.drag-tilt-inner {
		width: 100%;
		transform-origin: center 20%;
		transition: transform 140ms ease-out;
	}

	.drag-tilt-inner.is-docked {
		transition: transform 0.22s cubic-bezier(0.2, 0.9, 0.2, 1);
	}

	.badge-tilt {
		width: 100%;
		max-width: 320px;
		transition: transform 0.2s ease-out;
	}

	.pass-btn {
		position: relative;
		display: block;
		width: 100%;
		height: 446px;
		padding: 0;
		border: 0;
		background: transparent;
		text-align: left;
		perspective: 1100px;
		cursor: grab;
		border-radius: 20px;
		user-select: none;
		-webkit-user-select: none;
	}

	.pass-btn.is-dragging {
		cursor: grabbing;
	}

	.pass-slot-tab {
		position: absolute;
		left: 50%;
		top: -15px;
		width: 74px;
		height: 26px;
		margin-left: -37px;
		background: #141418;
		border-radius: 10px 10px 0 0;
		z-index: 2;
	}

	.pass-slot-tab::after {
		content: '';
		position: absolute;
		left: 14px;
		right: 14px;
		top: 7px;
		height: 7px;
		border-radius: 5px;
		background: var(--paper-alt);
	}

	.pass-flipper {
		position: absolute;
		inset: 0;
		display: block;
		transform-style: preserve-3d;
		transition: transform 0.85s var(--ease-flip);
	}

	.pass-btn.flipped .pass-flipper {
		transform: rotateY(180deg);
	}

	.pass-face {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		background: #141418;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		box-shadow: 0 34px 54px -26px rgba(10, 5, 60, 0.48);
		transition: box-shadow 0.35s ease;
	}

	.pass-btn.selected .pass-face {
		box-shadow:
			0 0 0 2px var(--accent),
			0 38px 60px -24px rgba(79, 60, 240, 0.34);
	}

	.pass-btn.is-dragging .pass-face {
		box-shadow:
			0 0 0 1px rgba(17, 17, 20, 0.25),
			0 42px 70px -18px rgba(10, 5, 60, 0.52);
	}

	.pass-front {
		padding: 11px;
		display: block;
	}

	.pass-panel {
		height: 100%;
		background: #ececf0;
		border-radius: 12px;
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		color: var(--ink);
	}

	.pass-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding-bottom: 10px;
		border-bottom: 1px solid rgba(17, 17, 20, 0.08);
	}

	.pass-index {
		font-size: 12px;
		font-weight: 500;
		color: var(--muted);
	}

	.cat-pill {
		padding: 3px 10px;
		border-radius: 9999px;
		font-size: 11px;
		font-weight: 600;
	}

	.pass-preview {
		position: relative;
		display: block;
		width: 100%;
		height: 146px;
		border-radius: 9px;
		overflow: hidden;
		background: #141418;
		border: 1px solid rgba(17, 17, 20, 0.14);
	}

	.pass-preview img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.pass-info {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.pass-title {
		font-size: 15px;
		font-weight: 700;
		line-height: 1.28;
		letter-spacing: -0.02em;
		color: var(--ink);
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.pass-issuer {
		font-size: 12px;
		font-weight: 500;
		color: var(--muted);
	}

	.pass-foot {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.pass-barcode {
		width: 100%;
		height: 20px;
		border-radius: 2px;
	}

	.pass-foot-row {
		display: flex;
		justify-content: space-between;
		font-size: 9px;
		color: var(--muted);
		letter-spacing: 0.06em;
	}

	.holo-sheen {
		position: absolute;
		inset: 0;
		border-radius: 20px;
		pointer-events: none;
		mix-blend-mode: soft-light;
		background: linear-gradient(
			115deg,
			transparent 24%,
			rgba(215, 255, 63, 0.5) 42%,
			rgba(255, 255, 255, 0.9) 48%,
			rgba(79, 60, 240, 0.55) 56%,
			transparent 72%
		);
		background-size: 260% 100%;
		background-position: var(--sheen-x, 50%) 0;
	}

	/* BACK FACE */
	.pass-back {
		transform: rotateY(180deg);
		overflow: hidden;
		display: flex;
		flex-direction: column;
		color: var(--paper);
	}

	.mag-stripe {
		margin-top: 22px;
		height: 36px;
		width: 100%;
		background: linear-gradient(180deg, #070709, #22222c 50%, #09090d);
		border-top: 1px solid rgba(255, 255, 255, 0.08);
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
	}

	.back-body {
		padding: 18px 20px 20px;
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.back-head {
		display: flex;
		justify-content: space-between;
		font-size: 10px;
		color: rgba(239, 236, 228, 0.55);
	}

	.back-issuer {
		margin-top: 12px;
		font-size: 18px;
		font-weight: 600;
		letter-spacing: -0.02em;
		color: #ffffff;
	}

	.back-period {
		margin-top: 4px;
		font-size: 10px;
		color: rgba(239, 236, 228, 0.62);
	}

	.back-desc {
		margin-top: 14px;
		font-size: 12.5px;
		line-height: 1.6;
		color: rgba(239, 236, 228, 0.84);
		display: -webkit-box;
		-webkit-line-clamp: 6;
		line-clamp: 6;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.back-bottom {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.back-barcode {
		width: 100%;
		height: 26px;
		border-radius: 2px;
	}

	.back-hint {
		font-size: 9px;
		color: rgba(239, 236, 228, 0.55);
		text-align: center;
		letter-spacing: 0.1em;
	}

	/* ---------- RIGHT: LIVE VERIFICATION DOSSIER ---------- */
	.dossier {
		position: relative;
		z-index: 10;
		background: var(--paper-alt);
		border: 1px solid var(--line);
		border-radius: 24px;
		padding: 26px;
		display: flex;
		flex-direction: column;
		gap: 18px;
		transition:
			border-color 0.25s ease,
			box-shadow 0.25s ease;
	}

	.dossier.is-drag-target {
		border-color: rgba(79, 60, 240, 0.45);
	}

	.dossier.is-sensor-hover {
		border-color: var(--accent);
		box-shadow: 0 0 0 2px rgba(79, 60, 240, 0.16);
	}

	.reg-mark {
		position: absolute;
		font-family: var(--font-mono);
		font-size: 12px;
		color: rgba(17, 17, 20, 0.28);
		pointer-events: none;
		user-select: none;
	}
	.reg-mark.tl {
		top: 10px;
		left: 12px;
	}
	.reg-mark.tr {
		top: 10px;
		right: 12px;
	}
	.reg-mark.bl {
		bottom: 8px;
		left: 12px;
	}
	.reg-mark.br {
		bottom: 8px;
		right: 12px;
	}

	.dossier-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 14px;
		border-bottom: 1px solid var(--line);
	}

	.dossier-eyebrow {
		color: var(--muted);
		font-size: 11px;
	}

	.dossier-tabs {
		display: flex;
		gap: 6px;
	}

	.tab-pill {
		width: 34px;
		height: 30px;
		border-radius: 9999px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.55);
		color: var(--ink);
		cursor: pointer;
		font-size: 11px;
		transition:
			background-color 0.2s ease,
			color 0.2s ease;
	}

	.tab-pill.active,
	.tab-pill:hover {
		background: var(--ink);
		color: var(--lime);
		border-color: var(--ink);
	}

	/* ---------- RFID / NFC SENSOR ZONE ---------- */
	.sensor-pad {
		position: relative;
		display: flex;
		align-items: center;
		padding: 9px 12px;
		border-radius: 12px;
		background: #141418;
		color: var(--paper);
		border: 1px solid rgba(17, 17, 20, 0.24);
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.sensor-pad.is-armed {
		border-style: dashed;
		border-color: rgba(215, 255, 63, 0.55);
	}

	.sensor-pad.is-hovering {
		border-style: solid;
		border-color: var(--lime);
		box-shadow: 0 0 0 2px var(--accent);
	}

	.sensor-pad.is-locking {
		border-color: #f59e0b;
		box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.3);
	}

	.sensor-pad.is-verified {
		border-color: rgba(215, 255, 63, 0.42);
	}

	.sensor-left {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		width: 100%;
	}

	.nfc-badge {
		position: relative;
		width: 26px;
		height: 26px;
		border-radius: 7px;
		border: 1px solid rgba(239, 236, 228, 0.14);
		background: rgba(255, 255, 255, 0.04);
		display: grid;
		place-items: center;
		flex-shrink: 0;
		color: rgba(239, 236, 228, 0.78);
		transition:
			color 0.2s ease,
			border-color 0.2s ease;
	}

	.sensor-pad.is-hovering .nfc-badge,
	.sensor-pad.is-verified .nfc-badge {
		color: var(--lime);
		border-color: rgba(215, 255, 63, 0.4);
	}

	.sensor-pad.is-locking .nfc-badge,
	.sensor-pad.is-sweeping .nfc-badge {
		color: #f59e0b;
		border-color: rgba(245, 158, 11, 0.45);
	}

	.nfc-icon {
		width: 16px;
		height: 16px;
		display: block;
	}

	.nfc-pulse-ring {
		position: absolute;
		inset: -3px;
		border-radius: 9px;
		border: 1px solid rgba(215, 255, 63, 0.36);
		opacity: 0;
		pointer-events: none;
		animation: nfc-idle-pulse 2.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
	}

	.sensor-pad.is-hovering .nfc-pulse-ring {
		border-color: var(--lime);
		animation: nfc-hover-pulse 0.85s ease-out infinite;
	}

	.sensor-pad.is-locking .nfc-pulse-ring {
		border-color: #f59e0b;
		animation: nfc-lock-flash 0.16s ease-out 1;
	}

	.sensor-status {
		font-size: 12.5px;
		font-weight: 500;
		color: rgba(239, 236, 228, 0.9);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.sensor-pad.is-hovering .sensor-status,
	.sensor-pad.is-verified .sensor-status {
		color: var(--lime);
	}

	.scanner-bay {
		position: relative;
		width: 100%;
		padding: 10px;
		border-radius: 16px;
		border: 1px solid var(--line);
		background: #ffffff;
		box-shadow: 0 18px 34px -20px rgba(17, 17, 20, 0.16);
		transition: border-color 0.2s ease;
	}

	.scanner-bay.is-armed {
		border-color: rgba(79, 60, 240, 0.42);
	}

	.scanner-bay.is-hovering {
		border-color: var(--accent);
	}

	.scanner-bay-inner {
		width: 100%;
		aspect-ratio: 16 / 10;
		border-radius: 9px;
		border: 1.5px dashed rgba(17, 17, 20, 0.18);
		background: var(--paper);
		padding: 20px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		gap: 8px;
		transition:
			border-color 0.2s ease,
			background-color 0.2s ease;
	}

	.scanner-bay.is-hovering .scanner-bay-inner {
		border-color: var(--accent);
		background: rgba(215, 255, 63, 0.14);
	}

	.bay-reticle {
		width: 36px;
		height: 36px;
		color: var(--muted);
		display: grid;
		place-items: center;
		transition: color 0.2s ease;
	}

	.scanner-bay.is-hovering .bay-reticle {
		color: var(--accent);
	}

	.bay-reticle svg {
		width: 32px;
		height: 32px;
	}

	.bay-eyebrow {
		font-size: 10px;
		letter-spacing: 0.08em;
		color: var(--accent);
	}

	.bay-title {
		margin: 0;
		font-size: 15px;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--ink);
	}

	.bay-sub {
		margin: 0;
		max-width: 300px;
		font-size: 12.5px;
		line-height: 1.5;
		color: var(--muted);
	}

	.dossier-thumb-btn {
		position: relative;
		display: block;
		width: 100%;
		padding: 10px;
		border-radius: 16px;
		border: 1px solid var(--line);
		background: #ffffff;
		cursor: pointer;
		overflow: visible;
		box-shadow: 0 18px 34px -20px rgba(17, 17, 20, 0.28);
		transition: transform 0.35s var(--ease-enter);
	}

	.dossier-thumb-btn:hover {
		transform: translateY(-2px);
	}

	.dossier-tape {
		position: absolute;
		top: -10px;
		left: 50%;
		width: 72px;
		height: 20px;
		margin-left: -36px;
		background: rgba(215, 255, 63, 0.82);
		border: 1px solid rgba(17, 17, 20, 0.14);
		transform: rotate(-1.5deg);
		z-index: 3;
	}

	.dossier-frame {
		position: relative;
		display: block;
		width: 100%;
		border-radius: 9px;
		overflow: hidden;
	}

	.dossier-frame img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border-radius: 9px;
	}

	.scan-sweep-track {
		position: absolute;
		inset: 0;
		pointer-events: none;
		overflow: hidden;
		z-index: 2;
	}

	.scan-beam {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			180deg,
			transparent 76%,
			rgba(79, 60, 240, 0.18) 91%,
			rgba(215, 255, 63, 0.48) 98%,
			var(--lime) 99%,
			var(--accent) 100%
		);
		will-change: transform;
		animation: cert-scan-sweep 0.3s linear forwards;
	}

	.is-settling {
		animation: dossier-settle 0.2s var(--ease-enter) forwards;
	}

	.zoom-chip {
		position: absolute;
		right: 18px;
		bottom: 18px;
		z-index: 3;
		padding: 5px 11px;
		border-radius: 9999px;
		background: rgba(20, 20, 24, 0.88);
		color: var(--lime);
		font-size: 10px;
	}

	.dossier-content {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.dossier-meta-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		padding: 12px 14px;
		border-radius: 12px;
		background: rgba(255, 255, 255, 0.55);
		border: 1px solid var(--line);
	}

	.meta-cell {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.meta-wide {
		grid-column: 1 / -1;
		padding-top: 8px;
		border-top: 1px solid var(--line);
	}

	.meta-k {
		font-size: 9.5px;
		color: var(--muted);
	}

	.meta-v {
		font-size: 13px;
		font-weight: 600;
		line-height: 1.4;
		min-height: 18.2px;
		color: var(--ink);
	}

	.meta-v.is-scrambling {
		font-family: var(--font-mono);
		color: var(--accent);
		letter-spacing: 0.04em;
	}

	.dossier-title {
		margin: 0;
		font-size: 20px;
		font-weight: 700;
		line-height: 1.28;
		letter-spacing: -0.025em;
		color: var(--ink);
	}

	.dossier-title.is-standby {
		color: var(--muted);
	}

	.dossier-desc {
		margin: 0;
		font-size: 14px;
		line-height: 1.65;
		color: var(--muted);
	}

	.dossier-actions {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 12px;
		padding-top: 6px;
	}

	.action-primary {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		padding: 6px 6px 6px 20px;
		border-radius: 9999px;
		border: 0;
		background: var(--ink);
		color: #ffffff;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: transform 0.3s var(--ease-enter);
	}

	.arr-dot {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: var(--lime);
		color: var(--ink);
		display: grid;
		place-items: center;
		font-size: 16px;
		transition: transform 0.35s var(--ease-enter);
	}

	.action-primary:hover:not(:disabled) .arr-dot {
		transform: rotate(45deg);
	}

	.action-primary:disabled {
		opacity: 0.42;
		cursor: not-allowed;
		pointer-events: none;
	}

	.action-secondary {
		padding: 10px 16px;
		border-radius: 9999px;
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.7);
		color: var(--ink);
		font-size: 11px;
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			border-color 0.25s ease;
	}

	.action-secondary:hover:not(:disabled) {
		background: var(--lime);
		border-color: var(--ink);
	}

	.action-secondary:disabled {
		opacity: 0.42;
		cursor: not-allowed;
		pointer-events: none;
	}

	@keyframes nfc-idle-pulse {
		0% {
			transform: scale(0.92);
			opacity: 0;
		}
		35% {
			opacity: 0.55;
		}
		100% {
			transform: scale(1.24);
			opacity: 0;
		}
	}

	@keyframes nfc-hover-pulse {
		0% {
			transform: scale(0.94);
			opacity: 0.85;
		}
		100% {
			transform: scale(1.3);
			opacity: 0;
		}
	}

	@keyframes nfc-lock-flash {
		0% {
			transform: scale(0.9);
			opacity: 1;
		}
		100% {
			transform: scale(1.36);
			opacity: 0;
		}
	}

	@keyframes led-blink {
		0%,
		49% {
			opacity: 1;
		}
		50%,
		100% {
			opacity: 0.25;
		}
	}

	@keyframes cert-scan-sweep {
		0% {
			transform: translate3d(0, -100%, 0);
			opacity: 0.95;
		}
		90% {
			opacity: 1;
		}
		100% {
			transform: translate3d(0, 0%, 0);
			opacity: 0;
		}
	}

	@keyframes dossier-settle {
		0% {
			opacity: 0.55;
			transform: translate3d(0, 4px, 0);
		}
		100% {
			opacity: 1;
			transform: translate3d(0, 0, 0);
		}
	}

	@media (max-width: 1100px) {
		.cred-stage {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 720px) {
		.rail-hooks {
			display: flex;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			gap: 18px;
			padding: 0 20px 28px;
			-webkit-overflow-scrolling: touch;
		}
		.hanger {
			flex: 0 0 84%;
			scroll-snap-align: center;
			transform: none;
		}
		.rail-bar {
			padding: 14px 16px;
		}
		.rail-code {
			font-size: 10px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.nfc-pulse-ring,
		.scan-beam,
		.is-settling {
			animation: none !important;
		}
		.drag-carrier.is-docked,
		.drag-carrier.is-returning,
		.drag-tilt-inner {
			transition: none !important;
		}
	}
</style>

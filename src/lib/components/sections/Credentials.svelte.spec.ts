import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Credentials from './Credentials.svelte';
import { credentials } from '$lib/data/site';

describe('Credentials.svelte', () => {
	it('starts empty with guidance prompt and scans when clicking tab 02', async () => {
		const onOpenImage = vi.fn();
		const { container } = render(Credentials, { credentials, onOpenImage });

		const sensor = page.getByRole('status');
		await expect.element(sensor).toHaveTextContent('Drag or click a card to preview');
		await expect.element(page.getByText('Select a card', { exact: true }).first()).toBeInTheDocument();
		await expect
			.element(page.getByText('Drag or click a card to preview').first())
			.toBeInTheDocument();

		const openBtn = page.getByRole('button', { name: 'Select a card first' });
		await expect.element(openBtn).toBeDisabled();

		const tab02 = page.getByRole('tab', { name: '02' });
		await tab02.click();

		// Immediately enters locking/reading state
		await expect.element(sensor).toHaveTextContent('Reading certificate...');

		// Settles to granted/verified after ~650ms and reveals credential data
		await expect.element(sensor).toHaveTextContent('Certificate loaded');
		await expect
			.element(page.getByRole('heading', { level: 3 }))
			.toHaveTextContent(credentials[1].title);
		expect(container.querySelector('.scanner-bay')).toBeNull();
	});

	it('triggers scan sequence and flips card on keyboard Enter activation', async () => {
		const onOpenImage = vi.fn();
		render(Credentials, { credentials, onOpenImage });

		const pass02 = page.getByRole('button', { name: new RegExp(credentials[1].title) });
		(pass02.element() as HTMLElement).focus();
		await userEvent.keyboard('{Enter}');

		const sensor = page.getByRole('status');
		await expect.element(sensor).toHaveTextContent('Reading certificate...');
		await expect.element(sensor).toHaveTextContent('Certificate loaded');
		await expect.element(pass02).toHaveAttribute('aria-pressed', 'true');
	});

	it('docks dragged card on terminal during scan, reveals data, then returns card to hook', async () => {
		const onOpenImage = vi.fn();
		const { container } = render(Credentials, { credentials, onOpenImage });

		const pass02Btn = container.querySelectorAll<HTMLButtonElement>('.pass-btn')[1];
		const dossierEl = container.querySelector<HTMLElement>('.dossier');
		const carrierEl = container.querySelectorAll<HTMLElement>('.drag-carrier')[1];
		expect(pass02Btn).not.toBeNull();
		expect(dossierEl).not.toBeNull();

		const cardRect = pass02Btn!.getBoundingClientRect();
		const dossierRect = dossierEl!.getBoundingClientRect();

		const startX = cardRect.left + cardRect.width / 2;
		const startY = cardRect.top + cardRect.height / 2;
		const targetX = dossierRect.left + dossierRect.width / 2;
		const targetY = dossierRect.top + 80;

		pass02Btn!.dispatchEvent(
			new PointerEvent('pointerdown', {
				bubbles: true,
				button: 0,
				pointerId: 1,
				pointerType: 'mouse',
				clientX: startX,
				clientY: startY
			})
		);

		window.dispatchEvent(
			new PointerEvent('pointermove', {
				bubbles: true,
				pointerId: 1,
				pointerType: 'mouse',
				clientX: startX + 20,
				clientY: startY + 10
			})
		);

		window.dispatchEvent(
			new PointerEvent('pointermove', {
				bubbles: true,
				pointerId: 1,
				pointerType: 'mouse',
				clientX: targetX,
				clientY: targetY
			})
		);

		const sensor = page.getByRole('status');
		await expect.element(sensor).toHaveTextContent('Release to preview');

		// Drop over the sensor hit-box -> card docks on terminal first
		window.dispatchEvent(
			new PointerEvent('pointerup', {
				bubbles: true,
				pointerId: 1,
				pointerType: 'mouse',
				clientX: targetX,
				clientY: targetY
			})
		);

		expect(carrierEl.classList.contains('is-docked')).toBe(true);
		await expect.element(sensor).toHaveTextContent('Reading certificate...');
		await expect.element(sensor).toHaveTextContent('Certificate loaded');

		// After data appears, card returns to its hook automatically
		await expect
			.poll(() => carrierEl.classList.contains('is-docked'), { timeout: 1500 })
			.toBe(false);
		expect(pass02Btn!.getAttribute('aria-pressed')).toBe('false');
	});
});

import * as THREE from 'three';

export function createBadgeTexture() {
	const texW = 1376;
	const texH = 1376;
	const cardCanvas = document.createElement('canvas');
	cardCanvas.width = texW;
	cardCanvas.height = texH;
	const ctx = cardCanvas.getContext('2d')!;

	function render(avatarImg?: HTMLImageElement) {
		ctx.fillStyle = '#0a0b10';
		ctx.fillRect(0, 0, texW, texH);

		const frontW = 688;
		const maxH = 1042;

		// =========================================================================
		// 1. FRONT FACE: Clean Minimalist Portrait + Name Only
		// =========================================================================
		ctx.fillStyle = '#fafafa';
		ctx.fillRect(0, 0, frontW, maxH);

		// Large centered portrait photo
		const photoW = 500;
		const photoH = 600;
		const photoX = (frontW - photoW) / 2;
		const photoY = 120;

		ctx.fillStyle = '#e4e4e7';
		ctx.beginPath();
		ctx.roundRect(photoX, photoY, photoW, photoH, 24);
		ctx.fill();

		if (avatarImg) {
			ctx.save();
			ctx.beginPath();
			ctx.roundRect(photoX, photoY, photoW, photoH, 24);
			ctx.clip();

			// Aspect-ratio-preserving cover crop so the photo never stretches
			const imgRatio = avatarImg.width / avatarImg.height;
			const boxRatio = photoW / photoH;
			let drawW = photoW;
			let drawH = photoH;
			let drawX = photoX;
			let drawY = photoY;

			if (imgRatio > boxRatio) {
				drawH = photoH;
				drawW = photoH * imgRatio;
				drawX = photoX - (drawW - photoW) / 2;
			} else {
				drawW = photoW;
				drawH = photoW / imgRatio;
				drawY = photoY - (drawH - photoH) / 4;
			}

			ctx.drawImage(avatarImg, drawX, drawY, drawW, drawH);
			ctx.restore();
		}

		// Subtle hairline border around photo
		ctx.strokeStyle = 'rgba(24, 24, 27, 0.08)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.roundRect(photoX, photoY, photoW, photoH, 24);
		ctx.stroke();

		// Name & Role only (clean editorial typography)
		ctx.textAlign = 'center';
		ctx.fillStyle = '#18181b';
		ctx.font = '700 50px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
		ctx.fillText('Ivan Maldini', frontW / 2, 815);

		ctx.fillStyle = '#71717a';
		ctx.font = '500 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
		ctx.fillText('Frontend Developer', frontW / 2, 862);

		// =========================================================================
		// 2. BACK FACE: Clean Minimalist Matte Back (No QR / No Barcode)
		// =========================================================================
		const backX = frontW;

		ctx.fillStyle = '#18181b';
		ctx.fillRect(backX, 0, frontW, maxH);

		ctx.textAlign = 'center';
		ctx.fillStyle = '#fafafa';
		ctx.font = '600 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
		ctx.fillText('Ivan Maldini', backX + frontW / 2, maxH / 2 - 10);

		ctx.fillStyle = '#a1a1aa';
		ctx.font = '400 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
		ctx.fillText('Frontend Developer · Jakarta', backX + frontW / 2, maxH / 2 + 28);
	}

	render();

	const texture = new THREE.CanvasTexture(cardCanvas);
	texture.flipY = false;
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 8;

	return {
		texture,
		updateAvatar(img: HTMLImageElement) {
			render(img);
			texture.needsUpdate = true;
		},
		dispose() {
			texture.dispose();
		}
	};
}

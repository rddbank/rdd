export async function copyText(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		try {
			const ta = document.createElement("textarea");
			ta.value = text;
			ta.style.position = "fixed";
			ta.style.opacity = "0";
			document.body.appendChild(ta);
			ta.select();
			document.execCommand("copy");
			ta.remove();
			return true;
		} catch {
			return false;
		}
	}
}

export async function shareQrFile(title = "QR-код оплаты") {
	try {
		const res = await fetch(`${import.meta.env.BASE_URL}qrcode-address.svg`);
		const svgText = await res.text();
		const png = await svgToPngBlob(svgText);
		if (!png) return false;
		const file = new File([png], "payment-qr.png", { type: "image/png" });
		// NOTE: SVG files fail canShare on most mobile browsers, PNG works.
		if (navigator.canShare?.({ files: [file] })) {
			await navigator.share({ files: [file], title });
			return true;
		}
	} catch {
		// Sharing files unsupported or dismissed.
	}
	return false;
}

export async function shareText(text) {
	try {
		if (navigator.share) {
			await navigator.share({ text });
			return true;
		}
	} catch {
		// User dismissed the sheet or share failed.
	}
	return false;
}

function svgToPngBlob(svgText, size = 1024) {
	return new Promise((resolve) => {
		const img = new Image();
		const url = URL.createObjectURL(
			new Blob([svgText], { type: "image/svg+xml" }),
		);
		img.onload = () => {
			try {
				const canvas = document.createElement("canvas");
				canvas.width = size;
				canvas.height = size;
				const ctx = canvas.getContext("2d");
				if (!ctx) {
					resolve(null);
					return;
				}
				ctx.fillStyle = "#000000";
				ctx.fillRect(0, 0, size, size);
				ctx.drawImage(img, 0, 0, size, size);
				canvas.toBlob((blob) => resolve(blob), "image/png");
			} catch {
				resolve(null);
			} finally {
				URL.revokeObjectURL(url);
			}
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			resolve(null);
		};
		img.src = url;
	});
}

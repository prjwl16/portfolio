import { fbm, mulberry32 } from "./math";

export const SHAPE_COUNT = 7;

export type ShapeBank = Float32Array[];

function createCanvas(width: number, height: number) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) throw new Error("2D canvas unavailable");
	return { canvas, ctx };
}

function sampleMask(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number,
	count: number,
	seed: number,
	depth: number,
	scaleFactor = 1.9,
	jitter = 0.028,
) {
	const { data } = ctx.getImageData(0, 0, width, height);
	const pixels: number[] = [];
	for (let y = 0; y < height; y += 1) {
		for (let x = 0; x < width; x += 1) {
			const alpha = data[(y * width + x) * 4 + 3];
			if (alpha > 40) pixels.push(x, y, alpha);
		}
	}

	const rand = mulberry32(seed);
	const out = new Float32Array(count * 3);
	const total = pixels.length / 3;
	if (total === 0) {
		throw new Error("particle mask was empty");
	}

	const order = new Uint32Array(total);
	for (let i = 0; i < total; i++) order[i] = i;
	for (let i = total - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		const swap = order[i];
		order[i] = order[j];
		order[j] = swap;
	}

	const scale = scaleFactor / Math.max(width, height);
	for (let i = 0; i < count; i++) {
		const pick = order[i % total] * 3;
		const px = pixels[pick] + (rand() - 0.5) * 1.1;
		const py = pixels[pick + 1] + (rand() - 0.5) * 1.1;
		const nx = (px - width / 2) * scale;
		const ny = (py - height / 2) * scale;
		const scribble = (fbm(px * 0.035, py * 0.035) - 0.5) * jitter;
		const angle = fbm(px * 0.02, py * 0.02) * Math.PI * 2;
		out[i * 3] = nx + Math.cos(angle) * scribble;
		out[i * 3 + 1] = ny + Math.sin(angle) * scribble;
		out[i * 3 + 2] = (rand() - 0.5) * depth + (fbm(px * 0.01, py * 0.01) - 0.5) * 0.06;
	}
	return out;
}

function centerShape(points: Float32Array) {
	let minX = Infinity;
	let maxX = -Infinity;
	let minY = Infinity;
	let maxY = -Infinity;
	for (let i = 0; i < points.length; i += 3) {
		minX = Math.min(minX, points[i]);
		maxX = Math.max(maxX, points[i]);
		minY = Math.min(minY, points[i + 1]);
		maxY = Math.max(maxY, points[i + 1]);
	}
	const cx = (minX + maxX) / 2;
	const cy = (minY + maxY) / 2;
	for (let i = 0; i < points.length; i += 3) {
		points[i] -= cx;
		points[i + 1] -= cy;
	}
	return points;
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
	const radius = Math.min(r, w / 2, h / 2);
	ctx.moveTo(x + radius, y);
	ctx.arcTo(x + w, y, x + w, y + h, radius);
	ctx.arcTo(x + w, y + h, x, y + h, radius);
	ctx.arcTo(x, y + h, x, y, radius);
	ctx.arcTo(x, y, x + w, y, radius);
	ctx.closePath();
}

function fillMonogramMask(ctx: CanvasRenderingContext2D, size: number) {
	const stemW = size * 0.168;
	const stemH = size * 0.78;
	const left = size * 0.22;
	const top = (size - stemH) / 2;
	const bowlX = left + stemW * 0.38;
	const bowlY = top;
	const bowlW = size * 0.42;
	const bowlH = size * 0.4;
	const radius = size * 0.055;
	const holeX = left + stemW + size * 0.018;
	const holeY = bowlY + size * 0.078;
	const holeW = bowlX + bowlW - holeX - size * 0.078;
	const holeH = bowlH - size * 0.156;

	ctx.fillStyle = "#fff";
	ctx.fillRect(left, top, stemW, stemH);
	ctx.beginPath();
	roundRectPath(ctx, bowlX, bowlY, bowlW, bowlH, radius);
	ctx.fill();

	ctx.globalCompositeOperation = "destination-out";
	ctx.fillStyle = "#fff";
	ctx.beginPath();
	roundRectPath(ctx, holeX, holeY, holeW, holeH, radius * 0.55);
	ctx.fill();
	ctx.globalCompositeOperation = "source-over";

	// Keep the stem solid where it meets the bowl.
	ctx.fillStyle = "#fff";
	ctx.fillRect(left, top, stemW, stemH);
}

function makeGeometricMonogram(count: number) {
	const rand = mulberry32(7);
	const out = new Float32Array(count * 3);
	for (let i = 0; i < count; i++) {
		const pick = rand();
		let x = 0;
		let y = 0;
		if (pick < 0.46) {
			x = -0.42 + rand() * 0.2;
			y = -0.78 + rand() * 1.56;
		} else if (pick < 0.9) {
			const angle = rand() * Math.PI * 2;
			const outer = 0.34 + rand() * 0.08;
			x = -0.02 + Math.cos(angle) * outer * 0.92;
			y = -0.4 + Math.sin(angle) * outer;
			if (Math.hypot((x + 0.02) / 0.72, (y + 0.4) / 0.62) < 0.55) {
				x = -0.42 + rand() * 0.2;
				y = -0.2 + rand() * 0.5;
			}
		} else {
			x = (rand() - 0.5) * 1.3;
			y = (rand() - 0.5) * 1.7;
		}
		out[i * 3] = x + (rand() - 0.5) * 0.02;
		out[i * 3 + 1] = y + (rand() - 0.5) * 0.02;
		out[i * 3 + 2] = (rand() - 0.5) * 0.12;
	}
	return centerShape(out);
}

function makeMonogram(count: number) {
	try {
		const size = 820;
		const { ctx } = createCanvas(size, size);
		fillMonogramMask(ctx, size);
		const sampled = sampleMask(ctx, size, size, count, 7, 0.12, 2.15, 0.034);
		const rand = mulberry32(19);
		const dust = Math.floor(count * 0.08);
		for (let i = 0; i < dust; i++) {
			const angle = rand() * Math.PI * 2;
			const radius = 0.72 + rand() * 0.55;
			sampled[i * 3] += Math.cos(angle) * radius * 0.18;
			sampled[i * 3 + 1] += Math.sin(angle) * radius * 0.16;
			sampled[i * 3 + 2] += (rand() - 0.5) * 0.2;
		}
		return centerShape(sampled);
	} catch {
		return makeGeometricMonogram(count);
	}
}

function makeCloud(count: number, seed: number, spread: number, flatten: number) {
	const rand = mulberry32(seed);
	const out = new Float32Array(count * 3);
	for (let i = 0; i < count; i++) {
		const u = rand();
		const v = rand();
		const theta = u * Math.PI * 2;
		const phi = Math.acos(2 * v - 1);
		const r = spread * (0.25 + rand() * 0.75);
		out[i * 3] = r * Math.sin(phi) * Math.cos(theta);
		out[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * flatten;
		out[i * 3 + 2] = r * Math.cos(phi) * 0.85;
	}
	return out;
}

function makeSphere(count: number) {
	const rand = mulberry32(23);
	const out = new Float32Array(count * 3);
	const golden = Math.PI * (3 - Math.sqrt(5));
	const shellCount = Math.floor(count * 0.9);
	const scale = 1.16;
	for (let i = 0; i < count; i++) {
		if (i < shellCount) {
			const y = 1 - (i / Math.max(shellCount - 1, 1)) * 2;
			const radius = Math.sqrt(Math.max(0, 1 - y * y));
			const theta = golden * i;
			const shell = 0.97 + rand() * 0.06;
			out[i * 3] = Math.cos(theta) * radius * shell * scale;
			out[i * 3 + 1] = y * shell * scale;
			out[i * 3 + 2] = Math.sin(theta) * radius * shell * scale;
		} else {
			const theta = rand() * Math.PI * 2;
			const reach = 1.05 + rand() * 0.28;
			out[i * 3] = Math.cos(theta) * 0.18 + reach;
			out[i * 3 + 1] = (rand() - 0.5) * 0.42;
			out[i * 3 + 2] = Math.sin(theta) * 0.35;
		}
	}
	return out;
}

function makeTiles(count: number) {
	const width = 1800;
	const height = 1180;
	const { ctx } = createCanvas(width, height);
	ctx.clearRect(0, 0, width, height);
	ctx.strokeStyle = "#fff";
	ctx.fillStyle = "#fff";
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	ctx.lineWidth = 46;

	const cols = 4;
	const rows = 4;
	const padX = 28;
	const padY = 22;
	const gapX = 26;
	const gapY = 24;
	const tileW = (width - padX * 2 - gapX * (cols - 1)) / cols;
	const tileH = (height - padY * 2 - gapY * (rows - 1)) / rows;
	const radius = 34;
	const rand = mulberry32(41);

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			const x = padX + col * (tileW + gapX);
			const y = padY + row * (tileH + gapY);
			ctx.beginPath();
			roundRectPath(ctx, x, y, tileW, tileH, radius);
			ctx.stroke();

			const nodes = 28 + Math.floor(rand() * 14);
			const nx = x + tileW * (0.18 + rand() * 0.16);
			const ny = y + tileH * (0.55 + rand() * 0.16);
			for (let n = 0; n < nodes; n++) {
				ctx.beginPath();
				ctx.arc(nx + (rand() - 0.5) * 54, ny + (rand() - 0.5) * 32, 2.4, 0, Math.PI * 2);
				ctx.fill();
			}
		}
	}

	let sampled: Float32Array;
	try {
		sampled = sampleMask(ctx, width, height, count, 41, 0.02, 1, 0.0012);
	} catch {
		sampled = makeCloud(count, 41, 1.35, 0.7);
	}
	const tiltX = 0.34;
	const tiltY = -0.22;
	for (let i = 0; i < count; i++) {
		const x = sampled[i * 3];
		const y = sampled[i * 3 + 1];
		const z = sampled[i * 3 + 2];
		const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
		const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
		sampled[i * 3] = x * Math.cos(tiltY) + z1 * Math.sin(tiltY);
		sampled[i * 3 + 1] = y1;
		sampled[i * 3 + 2] = -x * Math.sin(tiltY) + z1 * Math.cos(tiltY);
	}
	return sampled;
}

function makeWave(count: number) {
	const rand = mulberry32(59);
	const out = new Float32Array(count * 3);
	const cols = Math.ceil(Math.sqrt(count * 2.4));
	const rows = Math.ceil(count / cols);
	for (let i = 0; i < count; i++) {
		const col = i % cols;
		const row = Math.floor(i / cols);
		const u = col / Math.max(cols - 1, 1);
		const v = row / Math.max(rows - 1, 1);
		const x = (u - 0.5) * 2.7;
		const z = (v - 0.5) * 1.55;
		const pulse = Math.exp(-((u - 0.5) * (u - 0.5)) / 0.02) * 0.34;
		const y = Math.sin(u * Math.PI * 4.2) * 0.46 + Math.sin(v * Math.PI * 2.4) * 0.16 + pulse;
		const ribbon = (rand() - 0.5) * 0.022;
		out[i * 3] = x + (rand() - 0.5) * 0.02;
		out[i * 3 + 1] = y + ribbon;
		out[i * 3 + 2] = z * 0.72 + (rand() - 0.5) * 0.02;
	}
	return out;
}

function makeCode(count: number) {
	const width = 1800;
	const height = 1100;
	const { ctx } = createCanvas(width, height);
	ctx.clearRect(0, 0, width, height);
	ctx.fillStyle = "#fff";
	ctx.strokeStyle = "#fff";
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
	ctx.textBaseline = "top";
	const lines = ["const agent = invoke({", "  tools, evals,", "  clinic, pii,", "});", "latency = 64;", "trace.run();"];
	let fontSize = 132;
	const fontStack = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace`;
	ctx.font = fontStack;
	let longest = Math.max(...lines.map((line) => ctx.measureText(line).width));
	if (longest > width - 220) {
		fontSize = Math.floor(fontSize * ((width - 220) / longest));
		ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace`;
		longest = Math.max(...lines.map((line) => ctx.measureText(line).width));
	}
	ctx.lineWidth = Math.max(12, fontSize * 0.12);
	const lineH = fontSize * 1.18;
	const gap = fontSize * 1.15;
	const blockH = lines.length * lineH + gap;
	const top = (height - blockH) / 2;
	const left = (width - longest) / 2 - 40;
	lines.forEach((line, i) => {
		const y = top + i * lineH + (i >= 3 ? gap : 0);
		const x = left + (i % 2 === 0 ? 0 : 36);
		ctx.fillText(line, x, y);
		ctx.strokeText(line, x, y);
	});
	try {
		return sampleMask(ctx, width, height, count, 71, 0.012, 1, 0.004);
	} catch {
		return makeCloud(count, 71, 1.2, 0.55);
	}
}

function makeAmbient(count: number) {
	return makeCloud(count, 97, 1.7, 0.72);
}

function fitToViewport(points: Float32Array, width: number, height: number, fillX: number, fillY: number) {
	centerShape(points);
	let maxX = 0.001;
	let maxY = 0.001;
	for (let i = 0; i < points.length; i += 3) {
		maxX = Math.max(maxX, Math.abs(points[i]));
		maxY = Math.max(maxY, Math.abs(points[i + 1]));
	}
	const aspect = width / Math.max(height, 1);
	const xLimit = aspect >= 1 ? fillX * Math.min(aspect, 1.7) : fillX;
	const yLimit = aspect >= 1 ? fillY : fillY * Math.min(1 / aspect, 1.55);
	const scale = Math.min(xLimit / maxX, yLimit / maxY);
	for (let i = 0; i < points.length; i += 3) {
		points[i] *= scale;
		points[i + 1] *= scale;
		points[i + 2] *= scale;
	}
	return points;
}

export function buildShapes(count: number, width = 1440, height = 900): ShapeBank {
	const monogram = makeMonogram(count);
	const cloud = makeCloud(count, 11, 1.05, 0.68);
	const sphere = fitToViewport(makeSphere(count), width, height, 1.02, 1.12);
	let tiles = cloud;
	let wave = cloud;
	let code = cloud;
	try {
		tiles = fitToViewport(makeTiles(count), width, height, 1.16, 1.2);
	} catch {
		tiles = cloud;
	}
	try {
		wave = fitToViewport(makeWave(count), width, height, 1.18, 1.05);
	} catch {
		wave = cloud;
	}
	try {
		code = fitToViewport(makeCode(count), width, height, 1.14, 1.18);
	} catch {
		code = cloud;
	}
	return [monogram, cloud, sphere, tiles, wave, code, makeAmbient(count)];
}

export function projectPoint(x: number, y: number, z: number, width: number, height: number, yaw: number, pitch: number) {
	const cy = Math.cos(yaw);
	const sy = Math.sin(yaw);
	const cx = Math.cos(pitch);
	const sx = Math.sin(pitch);
	const x1 = x * cy + z * sy;
	const z1 = -x * sy + z * cy;
	const y1 = y * cx - z1 * sx;
	const z2 = y * sx + z1 * cx;
	const fov = 2.4;
	const scale = fov / (fov + z2 + 1.15);
	const size = Math.min(width, height) * 0.5;
	return {
		x: width * 0.5 + x1 * scale * size,
		y: height * 0.5 + y1 * scale * size,
		s: scale,
	};
}

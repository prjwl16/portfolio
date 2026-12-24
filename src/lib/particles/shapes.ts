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
		for (let i = 0; i < count; i++) {
			out[i * 3] = (rand() - 0.5) * 0.4;
			out[i * 3 + 1] = (rand() - 0.5) * 0.4;
			out[i * 3 + 2] = (rand() - 0.5) * depth;
		}
		return out;
	}

	const scale = scaleFactor / Math.max(width, height);
	for (let i = 0; i < count; i++) {
		const pick = Math.floor(rand() * total) * 3;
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

function fitShape(points: Float32Array, target: number) {
	centerShape(points);
	let extent = 0.001;
	for (let i = 0; i < points.length; i += 3) {
		extent = Math.max(extent, Math.abs(points[i]), Math.abs(points[i + 1]));
	}
	const scale = target / extent;
	for (let i = 0; i < points.length; i += 3) {
		points[i] *= scale;
		points[i + 1] *= scale;
		points[i + 2] *= scale;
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

function makeMonogram(count: number) {
	const size = 820;
	const { ctx } = createCanvas(size, size);
	fillMonogramMask(ctx, size);
	return centerShape(sampleMask(ctx, size, size, count, 7, 0.1, 2.35, 0.016));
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
	for (let i = 0; i < count; i++) {
		const y = 1 - (i / Math.max(count - 1, 1)) * 2;
		const radius = Math.sqrt(Math.max(0, 1 - y * y));
		const theta = golden * i;
		const stray = rand() > 0.93;
		const shell = stray ? 1.18 + rand() * 0.62 : 0.985 + (rand() - 0.5) * 0.03;
		const scale = 1.28;
		out[i * 3] = Math.cos(theta) * radius * shell * scale;
		out[i * 3 + 1] = y * shell * scale;
		out[i * 3 + 2] = Math.sin(theta) * radius * shell * scale;
	}
	return out;
}

function pointOnRoundedRect(x: number, y: number, w: number, h: number, r: number, t: number) {
	const radius = Math.min(r, w / 2, h / 2);
	const straightW = Math.max(w - radius * 2, 0);
	const straightH = Math.max(h - radius * 2, 0);
	const arc = (Math.PI * radius) / 2;
	const peri = straightW * 2 + straightH * 2 + arc * 4;
	let d = ((t % 1) + 1) % 1 * peri;

	if (d <= straightW) return { x: x + radius + d, y };
	d -= straightW;
	if (d <= arc) {
		const a = -Math.PI / 2 + d / radius;
		return { x: x + w - radius + Math.cos(a) * radius, y: y + radius + Math.sin(a) * radius };
	}
	d -= arc;
	if (d <= straightH) return { x: x + w, y: y + radius + d };
	d -= straightH;
	if (d <= arc) {
		const a = d / radius;
		return { x: x + w - radius + Math.cos(a) * radius, y: y + h - radius + Math.sin(a) * radius };
	}
	d -= arc;
	if (d <= straightW) return { x: x + w - radius - d, y: y + h };
	d -= straightW;
	if (d <= arc) {
		const a = Math.PI / 2 + d / radius;
		return { x: x + radius + Math.cos(a) * radius, y: y + h - radius + Math.sin(a) * radius };
	}
	d -= arc;
	if (d <= straightH) return { x, y: y + h - radius - d };
	d -= straightH;
	const a = Math.PI + d / radius;
	return { x: x + radius + Math.cos(a) * radius, y: y + radius + Math.sin(a) * radius };
}

function makeTiles(count: number) {
	const rand = mulberry32(41);
	const out = new Float32Array(count * 3);
	const cols = 4;
	const rows = 4;
	const tileW = 0.78;
	const tileH = 0.5;
	const gapX = 0.14;
	const gapY = 0.12;
	const radius = 0.11;
	const gridW = cols * tileW + (cols - 1) * gapX;
	const gridH = rows * tileH + (rows - 1) * gapY;
	const originX = -gridW / 2;
	const originY = -gridH / 2;
	const borderCount = Math.floor(count * 0.86);

	for (let i = 0; i < count; i++) {
		const tile = i % (cols * rows);
		const col = tile % cols;
		const row = Math.floor(tile / cols);
		const x = originX + col * (tileW + gapX);
		const y = originY + row * (tileH + gapY);
		let px: number;
		let py: number;
		if (i < borderCount) {
			const p = pointOnRoundedRect(x, y, tileW, tileH, radius, rand());
			const cx = x + tileW / 2;
			const cy = y + tileH / 2;
			const dx = p.x - cx;
			const dy = p.y - cy;
			const len = Math.hypot(dx, dy) || 1;
			const band = (rand() - 0.5) * 0.055;
			px = p.x + (dx / len) * band;
			py = p.y + (dy / len) * band;
		} else {
			const cx = x + tileW * (0.24 + rand() * 0.16);
			const cy = y + tileH * (0.58 + rand() * 0.18);
			px = cx + (rand() - 0.5) * 0.14;
			py = cy + (rand() - 0.5) * 0.09;
		}
		out[i * 3] = px;
		out[i * 3 + 1] = py;
		out[i * 3 + 2] = (rand() - 0.5) * 0.04;
	}

	const tiltX = 0.42;
	const tiltY = -0.28;
	for (let i = 0; i < count; i++) {
		const x = out[i * 3];
		const y = out[i * 3 + 1];
		const z = out[i * 3 + 2];
		const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
		const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
		out[i * 3] = x * Math.cos(tiltY) + z1 * Math.sin(tiltY);
		out[i * 3 + 1] = y1;
		out[i * 3 + 2] = -x * Math.sin(tiltY) + z1 * Math.cos(tiltY);
	}
	return fitShape(out, 2.15);
}

function makeWave(count: number) {
	const rand = mulberry32(59);
	const out = new Float32Array(count * 3);
	const cols = Math.ceil(Math.sqrt(count * 1.7));
	const rows = Math.ceil(count / cols);
	for (let i = 0; i < count; i++) {
		const col = i % cols;
		const row = Math.floor(i / cols);
		const u = col / Math.max(cols - 1, 1);
		const v = row / Math.max(rows - 1, 1);
		const x = (u - 0.5) * 2.7;
		const z = (v - 0.5) * 1.55;
		const pulse = Math.exp(-((u - 0.5) * (u - 0.5)) / 0.02) * 0.34;
		const y = Math.sin(u * Math.PI * 4.2) * 0.32 + Math.sin(v * Math.PI * 2.4) * 0.1 + pulse;
		const ribbon = (rand() - 0.5) * 0.07;
		out[i * 3] = x + (rand() - 0.5) * 0.02;
		out[i * 3 + 1] = y + ribbon;
		out[i * 3 + 2] = z * 0.72 + (rand() - 0.5) * 0.02;
	}
	return fitShape(out, 2.05);
}

function makeCode(count: number) {
	const width = 1800;
	const height = 980;
	const { ctx } = createCanvas(width, height);
	ctx.clearRect(0, 0, width, height);
	ctx.fillStyle = "#fff";
	ctx.strokeStyle = "#fff";
	ctx.lineJoin = "round";
	ctx.textBaseline = "top";
	const lines = ["const agent = invoke({", "  tools, evals", "});", "latency = 64;"];
	let fontSize = 148;
	ctx.font = `700 ${fontSize}px monospace`;
	const longest = Math.max(...lines.map((line) => ctx.measureText(line).width));
	if (longest > width - 160) {
		fontSize = Math.floor(fontSize * ((width - 160) / longest));
		ctx.font = `700 ${fontSize}px monospace`;
	}
	ctx.lineWidth = Math.max(8, fontSize * 0.08);
	const blockH = lines.length * fontSize * 1.28;
	const top = (height - blockH) / 2;
	lines.forEach((line, i) => {
		const y = top + i * fontSize * 1.28;
		const x = (width - ctx.measureText(line).width) / 2;
		ctx.fillText(line, x, y);
		ctx.strokeText(line, x, y);
	});
	return fitShape(sampleMask(ctx, width, height, count, 71, 0.02, 3.4, 0.0015), 1.72);
}

function makeAmbient(count: number) {
	return makeCloud(count, 97, 1.7, 0.72);
}

export function buildShapes(count: number): ShapeBank {
	return [makeMonogram(count), makeCloud(count, 11, 1.15, 0.7), makeSphere(count), makeTiles(count), makeWave(count), makeCode(count), makeAmbient(count)];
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

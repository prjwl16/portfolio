export function clamp(value: number, min: number, max: number) {
	return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number) {
	return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number) {
	const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
	return t * t * (3 - 2 * t);
}

export function mulberry32(seed: number) {
	let t = seed >>> 0;
	return function rand() {
		t += 0x6d2b79f5;
		let r = Math.imul(t ^ (t >>> 15), 1 | t);
		r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
		return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
	};
}

export function hash2(x: number, y: number) {
	const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
	return s - Math.floor(s);
}

export function valueNoise(x: number, y: number) {
	const x0 = Math.floor(x);
	const y0 = Math.floor(y);
	const fx = x - x0;
	const fy = y - y0;
	const sx = fx * fx * (3 - 2 * fx);
	const sy = fy * fy * (3 - 2 * fy);
	const n00 = hash2(x0, y0);
	const n10 = hash2(x0 + 1, y0);
	const n01 = hash2(x0, y0 + 1);
	const n11 = hash2(x0 + 1, y0 + 1);
	return lerp(lerp(n00, n10, sx), lerp(n01, n11, sx), sy);
}

export function fbm(x: number, y: number) {
	let value = 0;
	let amp = 0.5;
	let freq = 1;
	for (let i = 0; i < 4; i++) {
		value += amp * valueNoise(x * freq, y * freq);
		freq *= 2;
		amp *= 0.5;
	}
	return value;
}

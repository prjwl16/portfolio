import { experienceState } from "@/lib/experience-state";
import { clamp, lerp, mulberry32, smoothstep } from "./math";
import { buildShapes, projectPoint, type ShapeBank } from "./shapes";

const VERT = `#version 300 es
precision highp float;
in vec2 a_corner;
in vec2 a_position;
in float a_size;
in float a_alpha;
uniform vec2 u_resolution;
out vec2 v_corner;
out float v_alpha;
void main() {
	float halfSize = max(0.9, a_size * 0.55);
	vec2 pos = a_position + a_corner * halfSize;
	vec2 clip = (pos / u_resolution) * 2.0 - 1.0;
	clip.y *= -1.0;
	gl_Position = vec4(clip, 0.0, 1.0);
	v_corner = a_corner;
	v_alpha = a_alpha;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v_corner;
in float v_alpha;
uniform vec3 u_color;
out vec4 outColor;
void main() {
	float d = length(v_corner);
	if (d > 1.0) discard;
	float edge = smoothstep(1.0, 0.72, d);
	float alpha = v_alpha * edge;
	outColor = vec4(u_color * alpha, alpha);
}`;

const CORNERS = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);

type Pointer = { x: number; y: number; active: boolean };

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
	const shader = gl.createShader(type);
	if (!shader) throw new Error("shader alloc failed");
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		const info = gl.getShaderInfoLog(shader);
		gl.deleteShader(shader);
		throw new Error(info || "shader compile failed");
	}
	return shader;
}

function isDark() {
	return document.documentElement.classList.contains("dark");
}

export class ParticleEngine {
	private canvas: HTMLCanvasElement;
	private gl: WebGL2RenderingContext | null = null;
	private ctx2d: CanvasRenderingContext2D | null = null;
	private count = 0;
	private shapes: ShapeBank = [];
	private x: Float32Array = new Float32Array(0);
	private y: Float32Array = new Float32Array(0);
	private seed: Float32Array = new Float32Array(0);
	private sizes: Float32Array = new Float32Array(0);
	private alphas: Float32Array = new Float32Array(0);
	private positions: Float32Array = new Float32Array(0);
	private pointer: Pointer = { x: 0, y: 0, active: false };
	private pointerTarget: Pointer = { x: 0, y: 0, active: false };
	private raf = 0;
	private running = false;
	private disposed = false;
	private width = 1;
	private height = 1;
	private dpr = 1;
	private time = 0;
	private color = { r: 0.95, g: 0.95, b: 0.95 };
	private colorTarget = { r: 0.95, g: 0.95, b: 0.95 };
	private program: WebGLProgram | null = null;
	private vao: WebGLVertexArrayObject | null = null;
	private buffers: WebGLBuffer[] = [];
	private uniforms: { resolution: WebGLUniformLocation | null; color: WebGLUniformLocation | null } = {
		resolution: null,
		color: null,
	};
	private onContextLost = (event: Event) => {
		event.preventDefault();
		this.gl = null;
		this.program = null;
		this.vao = null;
		this.buffers = [];
		this.use2dFallback();
	};

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
	}

	start() {
		this.disposed = false;
		this.resize();
		this.initRenderer();
		this.running = true;
		this.loop(0);
		if (document.fonts?.ready) {
			document.fonts.ready.then(() => this.resample()).catch(() => undefined);
		}
	}

	stop() {
		this.disposed = true;
		this.running = false;
		cancelAnimationFrame(this.raf);
		this.canvas.removeEventListener("webglcontextlost", this.onContextLost);
		this.disposeGl();
	}

	resample() {
		if (this.disposed || this.count === 0) return;
		try {
			this.shapes = buildShapes(this.count, this.width, this.height);
		} catch {
			/* keep the shapes already on screen */
		}
	}

	resize() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const width = Math.max(1, window.innerWidth);
		const height = Math.max(1, window.innerHeight);
		this.dpr = dpr;
		this.width = width;
		this.height = height;
		this.canvas.width = Math.floor(width * dpr);
		this.canvas.height = Math.floor(height * dpr);
		this.canvas.style.width = `${width}px`;
		this.canvas.style.height = `${height}px`;
		if (this.gl) this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
		if (this.ctx2d) this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

		const nextCount = width < 768 ? 7200 : 10000;
		if (nextCount !== this.count || this.shapes.length === 0) this.rebuild(nextCount);
		else this.resample();
	}

	setPointer(x: number, y: number, active: boolean) {
		this.pointerTarget.x = x;
		this.pointerTarget.y = y;
		this.pointerTarget.active = active;
	}

	private rebuild(count: number) {
		this.count = count;
		this.shapes = buildShapes(count, this.width, this.height);
		this.x = new Float32Array(count);
		this.y = new Float32Array(count);
		this.seed = new Float32Array(count);
		this.sizes = new Float32Array(count);
		this.alphas = new Float32Array(count);
		this.positions = new Float32Array(count * 2);
		const rand = mulberry32(3);
		for (let i = 0; i < count; i++) {
			this.seed[i] = rand() * Math.PI * 2;
			this.sizes[i] = 1.7 + rand() * 0.3;
			const shape = this.shapes[0];
			const p = projectPoint(shape[i * 3], shape[i * 3 + 1], shape[i * 3 + 2], this.width, this.height, 0, 0);
			this.x[i] = p.x;
			this.y[i] = p.y;
			this.alphas[i] = 1;
			this.positions[i * 2] = p.x;
			this.positions[i * 2 + 1] = p.y;
		}
		this.uploadStatic();
	}

	private initRenderer() {
		this.canvas.addEventListener("webglcontextlost", this.onContextLost);
		let gl: WebGL2RenderingContext | null = null;
		try {
			gl = this.canvas.getContext("webgl2", {
				alpha: true,
				antialias: false,
				premultipliedAlpha: true,
				preserveDrawingBuffer: false,
			});
		} catch {
			gl = null;
		}
		if (gl && !gl.isContextLost()) {
			try {
				this.initGl(gl);
				this.gl = gl;
				this.uploadStatic();
				return;
			} catch {
				this.disposeGl();
			}
		}
		this.use2dFallback();
	}

	private use2dFallback() {
		this.disposeGl();
		let ctx = this.canvas.getContext("2d");
		if (!ctx) {
			const fresh = document.createElement("canvas");
			fresh.className = this.canvas.className;
			fresh.setAttribute("aria-hidden", "true");
			this.canvas.replaceWith(fresh);
			this.canvas = fresh;
			this.resize();
			ctx = fresh.getContext("2d");
		}
		this.ctx2d = ctx;
		if (this.ctx2d) this.ctx2d.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
	}

	private initGl(gl: WebGL2RenderingContext) {
		const vs = compile(gl, gl.VERTEX_SHADER, VERT);
		const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
		const program = gl.createProgram();
		if (!program) throw new Error("program alloc failed");
		gl.attachShader(program, vs);
		gl.attachShader(program, fs);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
			throw new Error(gl.getProgramInfoLog(program) || "link failed");
		}
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		this.program = program;
		this.vao = gl.createVertexArray();
		gl.bindVertexArray(this.vao);
		this.uniforms = {
			resolution: gl.getUniformLocation(program, "u_resolution"),
			color: gl.getUniformLocation(program, "u_color"),
		};
		const corner = gl.createBuffer();
		const position = gl.createBuffer();
		const size = gl.createBuffer();
		const alpha = gl.createBuffer();
		if (!corner || !position || !size || !alpha) throw new Error("buffer alloc failed");
		this.buffers = [corner, position, size, alpha];
		gl.bindBuffer(gl.ARRAY_BUFFER, corner);
		gl.bufferData(gl.ARRAY_BUFFER, CORNERS, gl.STATIC_DRAW);
		this.bindAttrib(gl, corner, "a_corner", 2, 0);
		this.bindAttrib(gl, position, "a_position", 2, 1);
		this.bindAttrib(gl, size, "a_size", 1, 1);
		this.bindAttrib(gl, alpha, "a_alpha", 1, 1);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.bindVertexArray(null);
	}

	private bindAttrib(gl: WebGL2RenderingContext, buffer: WebGLBuffer, name: string, size: number, divisor: number) {
		const loc = gl.getAttribLocation(this.program!, name);
		if (loc < 0) throw new Error(`missing attribute ${name}`);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
		gl.vertexAttribDivisor(loc, divisor);
	}

	private uploadStatic() {
		const gl = this.gl;
		if (!gl || !this.program || this.buffers.length < 4 || this.sizes.length === 0) return;
		gl.bindVertexArray(this.vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[2]);
		gl.bufferData(gl.ARRAY_BUFFER, this.sizes, gl.STATIC_DRAW);
		gl.bindVertexArray(null);
	}

	private disposeGl() {
		if (!this.gl) {
			this.program = null;
			this.vao = null;
			this.buffers = [];
			return;
		}
		const gl = this.gl;
		this.buffers.forEach((buffer) => gl.deleteBuffer(buffer));
		if (this.vao) gl.deleteVertexArray(this.vao);
		if (this.program) gl.deleteProgram(this.program);
		this.gl = null;
		this.program = null;
		this.vao = null;
		this.buffers = [];
	}

	private loop = (now: number) => {
		if (!this.running) return;
		this.raf = requestAnimationFrame(this.loop);
		const dt = this.time === 0 ? 0.016 : Math.min(0.033, (now - this.time) / 1000 || 0.016);
		this.time = now;
		this.step(dt);
		this.draw();
	};

	private chapterBlend() {
		const ambient = experienceState.ambient;
		if (ambient >= 0.999) return { a: 6, b: 6, t: 0, ambient: 1 };
		const progress = clamp(experienceState.storyProgress, 0, 1);
		const scaled = progress * 5;
		const a = Math.min(5, Math.floor(scaled));
		const b = Math.min(5, a + 1);
		const local = scaled - a;
		const t = smoothstep(0.08, 0.92, local);
		if (ambient > 0) return { a: 5, b: 6, t: ambient, ambient };
		return { a, b, t, ambient: 0 };
	}

	private step(dt: number) {
		const reduced = experienceState.reducedMotion;
		this.pointer.x = lerp(this.pointer.x, this.pointerTarget.x, 1 - Math.pow(0.001, dt));
		this.pointer.y = lerp(this.pointer.y, this.pointerTarget.y, 1 - Math.pow(0.001, dt));
		this.pointer.active = this.pointerTarget.active;

		const dark = isDark();
		this.colorTarget = dark ? { r: 0.949, g: 0.949, b: 0.949 } : { r: 0.078, g: 0.078, b: 0.078 };
		const ck = reduced ? 1 : 1 - Math.pow(0.0008, dt);
		this.color.r = lerp(this.color.r, this.colorTarget.r, ck);
		this.color.g = lerp(this.color.g, this.colorTarget.g, ck);
		this.color.b = lerp(this.color.b, this.colorTarget.b, ck);

		const { a, b, t, ambient } = this.chapterBlend();
		const shapeA = this.shapes[a];
		const shapeB = this.shapes[b];
		if (!shapeA || !shapeB) return;
		const yaw = reduced ? 0 : a === 2 || b === 2 ? this.time * 0.00012 : 0;
		const pitch = a === 3 || b === 3 ? 0.08 : 0;
		const wave = !reduced && (a === 4 || b === 4);
		const ease = reduced ? 1 : 1 - Math.exp(-5.2 * dt);
		const opacity = lerp(1, 0.14, ambient);

		for (let i = 0; i < this.count; i++) {
			const i3 = i * 3;
			let tx = lerp(shapeA[i3], shapeB[i3], t);
			let ty = lerp(shapeA[i3 + 1], shapeB[i3 + 1], t);
			const tz = lerp(shapeA[i3 + 2], shapeB[i3 + 2], t);
			if (wave) {
				ty += Math.sin(this.time * 0.0011 + tx * 3.4) * 0.035;
			}
			const projected = projectPoint(tx, ty, tz, this.width, this.height, yaw, pitch);
			let targetX = projected.x;
			let targetY = projected.y;

			if (!reduced) {
				const structured = a === 0 || b === 0 || a === 3 || b === 3 || a === 5 || b === 5;
				const idle = structured ? 0.28 : 0.55 + (i % 5) * 0.08;
				targetX += Math.sin(this.time * 0.0007 + this.seed[i]) * idle;
				targetY += Math.cos(this.time * 0.0006 + this.seed[i] * 1.3) * idle;
			}

			if (!reduced && this.pointer.active) {
				const dx = this.x[i] - this.pointer.x;
				const dy = this.y[i] - this.pointer.y;
				const dist = Math.hypot(dx, dy);
				const radius = 150;
				if (dist < radius && dist > 0.001) {
					const force = (1 - dist / radius) ** 2 * 34;
					this.x[i] += (dx / dist) * force * dt * 7;
					this.y[i] += (dy / dist) * force * dt * 7;
				}
			}

			if (reduced) {
				this.x[i] = targetX;
				this.y[i] = targetY;
			} else {
				this.x[i] = lerp(this.x[i], targetX, ease);
				this.y[i] = lerp(this.y[i], targetY, ease);
			}

			this.positions[i * 2] = this.x[i];
			this.positions[i * 2 + 1] = this.y[i];
			this.alphas[i] = opacity * (0.9 + projected.s * 0.1);
		}
	}

	private draw() {
		if (this.gl && this.program && this.buffers.length === 4) {
			const gl = this.gl;
			if (gl.isContextLost()) {
				this.use2dFallback();
			} else {
				gl.viewport(0, 0, this.canvas.width, this.canvas.height);
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.useProgram(this.program);
				gl.bindVertexArray(this.vao);
				gl.uniform2f(this.uniforms.resolution, this.width, this.height);
				gl.uniform3f(this.uniforms.color, this.color.r, this.color.g, this.color.b);
				gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[1]);
				gl.bufferData(gl.ARRAY_BUFFER, this.positions, gl.DYNAMIC_DRAW);
				gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[3]);
				gl.bufferData(gl.ARRAY_BUFFER, this.alphas, gl.DYNAMIC_DRAW);
				gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, this.count);
				gl.bindVertexArray(null);
				return;
			}
		}

		if (!this.ctx2d) return;
		const ctx = this.ctx2d;
		ctx.clearRect(0, 0, this.width, this.height);
		const r = Math.round(this.color.r * 255);
		const g = Math.round(this.color.g * 255);
		const b = Math.round(this.color.b * 255);
		for (let i = 0; i < this.count; i++) {
			const radius = Math.max(0.9, this.sizes[i] * 0.55);
			ctx.fillStyle = `rgba(${r},${g},${b},${this.alphas[i]})`;
			ctx.beginPath();
			ctx.arc(this.x[i], this.y[i], radius, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}

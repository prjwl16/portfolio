import { experienceState } from "@/lib/experience-state";
import { clamp, lerp, mulberry32, smoothstep } from "./math";
import { buildShapes, projectPoint, type ShapeBank } from "./shapes";

const VERT = `#version 300 es
in vec2 a_position;
in float a_size;
in float a_alpha;
uniform vec2 u_resolution;
uniform float u_dpr;
out float v_alpha;
void main() {
	vec2 clip = (a_position / u_resolution) * 2.0 - 1.0;
	clip.y *= -1.0;
	gl_Position = vec4(clip, 0.0, 1.0);
	gl_PointSize = max(1.0, a_size * u_dpr);
	v_alpha = a_alpha;
}`;

const FRAG = `#version 300 es
precision highp float;
in float v_alpha;
uniform vec3 u_color;
out vec4 outColor;
void main() {
	vec2 c = gl_PointCoord - vec2(0.5);
	float d = length(c);
	if (d > 0.5) discard;
	float edge = smoothstep(0.5, 0.28, d);
	outColor = vec4(u_color, v_alpha * edge);
}`;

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
	private vx: Float32Array = new Float32Array(0);
	private vy: Float32Array = new Float32Array(0);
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
	private uniforms: { resolution: WebGLUniformLocation | null; dpr: WebGLUniformLocation | null; color: WebGLUniformLocation | null } = {
		resolution: null,
		dpr: null,
		color: null,
	};

	constructor(canvas: HTMLCanvasElement) {
		this.canvas = canvas;
	}

	start() {
		this.disposed = false;
		const boot = () => {
			if (this.disposed) return;
			this.resize();
			this.initRenderer();
			this.running = true;
			this.loop(0);
		};
		if (document.fonts?.ready) {
			document.fonts.ready.then(boot).catch(boot);
		} else {
			boot();
		}
	}

	stop() {
		this.disposed = true;
		this.running = false;
		cancelAnimationFrame(this.raf);
		this.disposeGl();
	}

	resize() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const width = window.innerWidth;
		const height = window.innerHeight;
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
		if (nextCount !== this.count) this.rebuild(nextCount);
	}

	setPointer(x: number, y: number, active: boolean) {
		this.pointerTarget.x = x;
		this.pointerTarget.y = y;
		this.pointerTarget.active = active;
	}

	private rebuild(count: number) {
		this.count = count;
		this.shapes = buildShapes(count);
		this.x = new Float32Array(count);
		this.y = new Float32Array(count);
		this.vx = new Float32Array(count);
		this.vy = new Float32Array(count);
		this.seed = new Float32Array(count);
		this.sizes = new Float32Array(count);
		this.alphas = new Float32Array(count);
		this.positions = new Float32Array(count * 2);
		const rand = mulberry32(3);
		for (let i = 0; i < count; i++) {
			this.seed[i] = rand() * Math.PI * 2;
			this.sizes[i] = 1.35 + rand() * 0.75;
			const p = projectPoint(this.shapes[0][i * 3], this.shapes[0][i * 3 + 1], this.shapes[0][i * 3 + 2], this.width, this.height, 0, 0);
			this.x[i] = p.x;
			this.y[i] = p.y;
		}
		this.uploadStatic();
	}

	private initRenderer() {
		const gl = this.canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
		if (gl) {
			try {
				this.initGl(gl);
				this.gl = gl;
				return;
			} catch {
				this.disposeGl();
			}
		}
		this.ctx2d = this.canvas.getContext("2d");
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
			dpr: gl.getUniformLocation(program, "u_dpr"),
			color: gl.getUniformLocation(program, "u_color"),
		};
		this.buffers = [gl.createBuffer()!, gl.createBuffer()!, gl.createBuffer()!];
		this.bindAttrib(gl, this.buffers[0], "a_position", 2);
		this.bindAttrib(gl, this.buffers[1], "a_size", 1);
		this.bindAttrib(gl, this.buffers[2], "a_alpha", 1);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
		this.uploadStatic();
	}

	private bindAttrib(gl: WebGL2RenderingContext, buffer: WebGLBuffer, name: string, size: number) {
		const loc = gl.getAttribLocation(this.program!, name);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
	}

	private uploadStatic() {
		if (!this.gl || !this.program) return;
		const gl = this.gl;
		gl.bindVertexArray(this.vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[1]);
		gl.bufferData(gl.ARRAY_BUFFER, this.sizes, gl.STATIC_DRAW);
	}

	private disposeGl() {
		if (!this.gl) return;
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
		const yaw = reduced ? 0 : a === 2 || b === 2 ? this.time * 0.00012 : 0;
		const pitch = a === 3 || b === 3 ? 0.08 : 0;
		const wave = !reduced && (a === 4 || b === 4);
		const spring = reduced ? 1 : 1 - Math.pow(0.00035, dt);
		const damp = reduced ? 0 : Math.pow(0.08, dt);
		const opacity = lerp(1, 0.16, ambient);

		for (let i = 0; i < this.count; i++) {
			const i3 = i * 3;
			let tx = lerp(shapeA[i3], shapeB[i3], t);
			let ty = lerp(shapeA[i3 + 1], shapeB[i3 + 1], t);
			let tz = lerp(shapeA[i3 + 2], shapeB[i3 + 2], t);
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
				const radius = 160;
				if (dist < radius && dist > 0.001) {
					const force = (1 - dist / radius) ** 2 * 46;
					this.vx[i] += (dx / dist) * force * dt * 8;
					this.vy[i] += (dy / dist) * force * dt * 8;
				}
			}

			if (reduced) {
				this.x[i] = targetX;
				this.y[i] = targetY;
				this.vx[i] = 0;
				this.vy[i] = 0;
			} else {
				this.vx[i] += (targetX - this.x[i]) * spring * 8;
				this.vy[i] += (targetY - this.y[i]) * spring * 8;
				this.vx[i] *= damp;
				this.vy[i] *= damp;
				this.x[i] += this.vx[i];
				this.y[i] += this.vy[i];
			}

			this.positions[i * 2] = this.x[i];
			this.positions[i * 2 + 1] = this.y[i];
			this.alphas[i] = opacity * (0.72 + projected.s * 0.28);
		}
	}

	private draw() {
		if (this.gl && this.program) {
			const gl = this.gl;
			gl.viewport(0, 0, this.canvas.width, this.canvas.height);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.useProgram(this.program);
			gl.bindVertexArray(this.vao);
			gl.uniform2f(this.uniforms.resolution, this.width, this.height);
			gl.uniform1f(this.uniforms.dpr, this.dpr);
			gl.uniform3f(this.uniforms.color, this.color.r, this.color.g, this.color.b);
			gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[0]);
			gl.bufferData(gl.ARRAY_BUFFER, this.positions, gl.DYNAMIC_DRAW);
			gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[2]);
			gl.bufferData(gl.ARRAY_BUFFER, this.alphas, gl.DYNAMIC_DRAW);
			gl.drawArrays(gl.POINTS, 0, this.count);
			return;
		}

		if (!this.ctx2d) return;
		const ctx = this.ctx2d;
		ctx.clearRect(0, 0, this.width, this.height);
		const r = Math.round(this.color.r * 255);
		const g = Math.round(this.color.g * 255);
		const b = Math.round(this.color.b * 255);
		for (let i = 0; i < this.count; i++) {
			ctx.fillStyle = `rgba(${r},${g},${b},${this.alphas[i]})`;
			const s = this.sizes[i];
			ctx.fillRect(this.x[i], this.y[i], s, s);
		}
	}
}

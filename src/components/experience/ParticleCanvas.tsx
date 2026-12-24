"use client";

import { useEffect, useRef } from "react";
import { setExperienceState } from "@/lib/experience-state";
import { ParticleEngine } from "@/lib/particles/engine";

export function ParticleCanvas() {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const media = window.matchMedia("(prefers-reduced-motion: reduce)");
		const syncMotion = () => setExperienceState({ reducedMotion: media.matches });
		syncMotion();
		media.addEventListener("change", syncMotion);

		const engine = new ParticleEngine(canvas);
		engine.start();

		const onResize = () => engine.resize();
		const onPointer = (event: PointerEvent) => engine.setPointer(event.clientX, event.clientY, true);
		const onLeave = () => engine.setPointer(0, 0, false);

		window.addEventListener("resize", onResize);
		window.addEventListener("pointermove", onPointer, { passive: true });
		window.addEventListener("pointerleave", onLeave);
		document.addEventListener("mouseleave", onLeave);

		return () => {
			media.removeEventListener("change", syncMotion);
			window.removeEventListener("resize", onResize);
			window.removeEventListener("pointermove", onPointer);
			window.removeEventListener("pointerleave", onLeave);
			document.removeEventListener("mouseleave", onLeave);
			engine.stop();
		};
	}, []);

	return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />;
}

"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { registerScrollTo, setExperienceState } from "@/lib/experience-state";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
	useEffect(() => {
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		setExperienceState({ reducedMotion: reduced });
		if (reduced) {
			registerScrollTo((id) => {
				document.getElementById(id)?.scrollIntoView({ behavior: "auto", block: "start" });
			});
			return () => registerScrollTo(null);
		}

		const lenis = new Lenis({
			lerp: 0.085,
			smoothWheel: true,
			autoRaf: true,
		});

		registerScrollTo((id) => {
			const node = document.getElementById(id);
			if (node) lenis.scrollTo(node, { offset: 0, duration: 1.15 });
		});

		return () => {
			registerScrollTo(null);
			lenis.destroy();
		};
	}, []);

	return <>{children}</>;
}

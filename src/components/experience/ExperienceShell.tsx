"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { setExperienceState } from "@/lib/experience-state";
import { Chrome } from "./Chrome";
import { ParticleCanvas } from "./ParticleCanvas";
import { SmoothScroll } from "./SmoothScroll";

export function ExperienceShell({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();

	useEffect(() => {
		if (pathname !== "/") {
			setExperienceState({ mode: "ambient", storyProgress: 1, ambient: 1 });
		}
	}, [pathname]);

	return (
		<SmoothScroll>
			<ParticleCanvas />
			<Chrome />
			{children}
		</SmoothScroll>
	);
}

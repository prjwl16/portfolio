export type ExperienceMode = "story" | "ambient";

export type ExperienceState = {
	mode: ExperienceMode;
	storyProgress: number;
	ambient: number;
	reducedMotion: boolean;
};

export const experienceState: ExperienceState = {
	mode: "story",
	storyProgress: 0,
	ambient: 0,
	reducedMotion: false,
};

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeExperience(listener: Listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function setExperienceState(partial: Partial<ExperienceState>) {
	Object.assign(experienceState, partial);
	listeners.forEach((listener) => listener());
}

let scrollToHandler: ((id: string) => void) | null = null;

export function registerScrollTo(handler: ((id: string) => void) | null) {
	scrollToHandler = handler;
}

export function scrollToSection(id: string) {
	if (scrollToHandler) {
		scrollToHandler(id);
		return;
	}
	const node = document.getElementById(id);
	node?.scrollIntoView({ behavior: "smooth", block: "start" });
}

"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/constants/projects";
import { profile, socials, storyCaptions } from "@/constants/site";
import { timeline } from "@/constants/timeline";
import { scrollToSection, setExperienceState } from "@/lib/experience-state";
import { clamp, smoothstep } from "@/lib/particles/math";

function captionOpacity(progress: number, chapter: number) {
	if (chapter === 0) return 0;
	const center = chapter / 5;
	const dist = Math.abs(progress - center);
	return 1 - smoothstep(0.045, 0.11, dist);
}

export function HomeExperience() {
	const storyRef = useRef<HTMLElement>(null);
	const [progress, setProgress] = useState(0);
	const [ambient, setAmbient] = useState(0);

	useEffect(() => {
		const update = () => {
			const story = storyRef.current;
			if (!story) return;
			const rect = story.getBoundingClientRect();
			const travel = Math.max(story.offsetHeight - window.innerHeight, 1);
			const storyProgress = clamp(-rect.top / travel, 0, 1);
			const work = document.getElementById("work");
			let nextAmbient = 0;
			if (work) {
				const workTop = work.getBoundingClientRect().top;
				nextAmbient = 1 - clamp(workTop / window.innerHeight, 0, 1);
			} else if (rect.bottom <= window.innerHeight) {
				nextAmbient = 1;
			}
			setProgress(storyProgress);
			setAmbient(nextAmbient);
			setExperienceState({
				mode: nextAmbient > 0.55 ? "ambient" : "story",
				storyProgress,
				ambient: nextAmbient,
			});
		};

		update();
		window.addEventListener("scroll", update, { passive: true });
		window.addEventListener("resize", update);

		const hash = window.location.hash.replace("#", "");
		const hashTimer = window.setTimeout(() => {
			if (hash) scrollToSection(hash);
		}, 40);

		return () => {
			window.clearTimeout(hashTimer);
			window.removeEventListener("scroll", update);
			window.removeEventListener("resize", update);
		};
	}, []);

	const heroArrow = progress < 0.08 && ambient < 0.2;

	return (
		<>
			<section ref={storyRef} id="home" className="story" aria-label="Introduction">
				<div className="story-stage">
					<h1 className="sr-only">Prajwal More, Engineer</h1>
					{storyCaptions.map((caption, index) =>
						caption ? (
							<p key={caption} className="story-caption" style={{ opacity: captionOpacity(progress, index) * (1 - ambient) }}>
								{caption}
							</p>
						) : null,
					)}
				</div>
			</section>

			<button
				type="button"
				className="story-arrow"
				style={{ opacity: heroArrow ? 1 : 0, pointerEvents: heroArrow ? "auto" : "none" }}
				onClick={() => {
					window.scrollTo({ top: window.innerHeight * 1.05, behavior: "smooth" });
				}}
				aria-label="Scroll to next chapter"
			>
				↓
			</button>

			<div className="content-wrap">
				<section id="work" className="content-section" aria-labelledby="work-heading">
					<h2 id="work-heading">Work</h2>
					<ol className="entry-list">
						{timeline.map((role) => (
							<li key={role.company}>
								<div className="entry-head">
									<h3>{role.company}</h3>
									<p>
										{role.dateTime ? <time dateTime={role.dateTime}>{role.date}</time> : role.date}
									</p>
								</div>
								<p className="entry-role">{role.title}</p>
								<ul>
									{role.responsibilities.map((item) => (
										<li key={item}>{item}</li>
									))}
								</ul>
							</li>
						))}
					</ol>
				</section>

				<section id="projects" className="content-section" aria-labelledby="projects-heading">
					<h2 id="projects-heading">Projects</h2>
					<ol className="entry-list">
						{projects.map((project) => (
							<li key={project.slug}>
								<h3>
									{project.href ? (
										<a href={project.href} target="_blank" rel="noopener noreferrer">
											{project.title}
											<span className="sr-only"> (opens in a new tab)</span>
										</a>
									) : (
										project.title
									)}
								</h3>
								{project.note ? <p className="entry-role">{project.note}</p> : null}
								<p>{project.description}</p>
								{project.stack ? <p className="entry-stack">{project.stack.join(" · ")}</p> : null}
							</li>
						))}
					</ol>
				</section>

				<section id="contact" className="content-section" aria-labelledby="contact-heading">
					<h2 id="contact-heading">Contact</h2>
					<p className="lede">Email is the best way to reach me.</p>
					<p>
						<a href={`mailto:${profile.email}`}>{profile.email}</a>
						<span aria-hidden="true"> · </span>
						<a href={profile.resumeHref} target="_blank" rel="noopener noreferrer">
							Resume
							<span className="sr-only"> (opens in a new tab)</span>
						</a>
					</p>
					<ul className="contact-links">
						{socials.map((item) => (
							<li key={item.href}>
								<a href={item.href} target="_blank" rel="noopener noreferrer">
									{item.label}
									<span className="sr-only"> (opens in a new tab)</span>
								</a>
							</li>
						))}
					</ul>
				</section>
			</div>
		</>
	);
}

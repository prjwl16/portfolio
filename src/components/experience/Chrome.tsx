"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { chromeSocials, nav, profile, THEME_KEY } from "@/constants/site";
import { scrollToSection } from "@/lib/experience-state";
import { cn } from "@/lib/cn";

function applyTheme(dark: boolean) {
	document.documentElement.classList.toggle("dark", dark);
	document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

function ModeToggle() {
	const [dark, setDark] = useState(true);

	useEffect(() => {
		setDark(document.documentElement.classList.contains("dark"));
	}, []);

	function toggle() {
		const next = !document.documentElement.classList.contains("dark");
		applyTheme(next);
		setDark(next);
		try {
			localStorage.setItem(THEME_KEY, next ? "dark" : "light");
		} catch {
			/* storage unavailable */
		}
	}

	return (
		<button type="button" className="mode-pill" onClick={toggle} aria-pressed={dark} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
			<span className="mode-pill-icon" aria-hidden="true" />
			Mode
		</button>
	);
}

export function Chrome() {
	const pathname = usePathname();
	const [active, setActive] = useState("home");
	const isHome = pathname === "/";

	useEffect(() => {
		if (!isHome) {
			if (pathname.startsWith("/work")) setActive("work");
			else if (pathname.startsWith("/projects")) setActive("projects");
			else if (pathname.startsWith("/contact")) setActive("contact");
			else setActive("home");
			return;
		}

		const ids = ["home", "work", "projects", "contact"];
		const update = () => {
			const marker = window.innerHeight * 0.38;
			let current = "home";
			for (const id of ids) {
				const node = document.getElementById(id);
				if (!node) continue;
				if (node.getBoundingClientRect().top <= marker) current = id;
			}
			const contact = document.getElementById("contact");
			const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 12;
			if (contact && (nearBottom || contact.getBoundingClientRect().top <= window.innerHeight * 0.62)) {
				current = "contact";
			}
			setActive(current);
		};

		update();
		window.addEventListener("scroll", update, { passive: true });
		return () => window.removeEventListener("scroll", update);
	}, [isHome, pathname]);

	function onNav(event: React.MouseEvent<HTMLAnchorElement>, id: string, href: string) {
		if (!isHome) return;
		event.preventDefault();
		scrollToSection(id);
		history.replaceState(null, "", href === "/" ? "/" : `/#${id}`);
	}

	return (
		<div className="chrome">
			<div className="chrome-scrim" aria-hidden="true" />
			<div className="chrome-tl">
				<Link href="/" className="chrome-name">
					{profile.name}
				</Link>
				<p>{profile.role}</p>
				<p>
					{chromeSocials.map((item, index) => (
						<span key={item.href}>
							{index > 0 ? " · " : null}
							<a href={item.href} target="_blank" rel="noopener noreferrer">
								{item.label}
							</a>
						</span>
					))}
				</p>
			</div>

			<div className="chrome-tr">
				<p>{profile.location}</p>
				<p>{profile.focus}</p>
				<p>{profile.companies}</p>
			</div>

			<nav className="chrome-rail" aria-label="Primary">
				<ul>
					{nav.map((item) => (
						<li key={item.id}>
							<Link
								href={isHome ? (item.id === "home" ? "/" : `/#${item.id}`) : item.href}
								aria-current={active === item.id ? "true" : undefined}
								className={cn(active === item.id && "is-active")}
								onClick={(event) => onNav(event, item.id, item.href)}
							>
								{active === item.id ? <span aria-hidden="true">• </span> : null}
								{item.label}
							</Link>
						</li>
					))}
					<li>
						<a href={profile.resumeHref} target="_blank" rel="noopener noreferrer">
							Resume
							<span className="sr-only"> (opens in a new tab)</span>
						</a>
					</li>
				</ul>
			</nav>

			<div className="chrome-dock">
				<div className="chrome-bl">
					<ModeToggle />
				</div>

				<nav className="chrome-mobile" aria-label="Mobile">
					<ul>
						{nav.map((item) => (
							<li key={item.id}>
								<Link
									href={isHome ? (item.id === "home" ? "/" : `/#${item.id}`) : item.href}
									aria-current={active === item.id ? "true" : undefined}
									className={cn(active === item.id && "is-active")}
									onClick={(event) => onNav(event, item.id, item.href)}
								>
									{item.label}
								</Link>
							</li>
						))}
						<li>
							<a href={profile.resumeHref} target="_blank" rel="noopener noreferrer">
								Resume
							</a>
						</li>
					</ul>
				</nav>
			</div>

			<p className="chrome-br">{profile.tagline}</p>
		</div>
	);
}

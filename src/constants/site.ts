export const ogImage = {
	url: "/og.jpg",
	width: 1200,
	height: 1200,
	alt: "Prajwal More",
} as const;

export const profile = {
	name: "Prajwal More",
	role: "Engineer",
	location: "Bengaluru, India",
	email: "prajumore76@gmail.com",
	url: "https://prajwal.wtf",
	resumeHref: "/Prajwal_More_Resume.pdf",
	tagline: "AI agents & distributed systems, engineered end to end.",
	focus: "AI agents & distributed systems",
	companies: "Dezy · Flipkart · Cleartrip",
	description:
		"Engineer in Bengaluru. I build things across the stack — AI agents and distributed systems, end to end. Senior Software Engineer at Dezy, previously at Flipkart and Cleartrip.",
};

export const nav = [
	{ id: "home", href: "/", hash: "#home", label: "Home" },
	{ id: "work", href: "/work", hash: "#work", label: "Work" },
	{ id: "projects", href: "/projects", hash: "#projects", label: "Projects" },
	{ id: "contact", href: "/contact", hash: "#contact", label: "Contact" },
] as const;

export const socials = [
	{ label: "LinkedIn", href: "https://www.linkedin.com/in/moreprajwal/" },
	{ label: "GitHub", href: "https://github.com/prjwl16" },
	{ label: "X", href: "https://x.com/prjwl_16" },
	{ label: "Instagram", href: "https://www.instagram.com/prajwal._.16/" },
	{ label: "LeetCode", href: "https://leetcode.com/u/prjwl16/" },
] as const;

export const chromeSocials = socials.slice(0, 3);

export const stack = [
	"Java",
	"JavaScript",
	"TypeScript",
	"Node.js",
	"NestJS",
	"React",
	"Next.js",
	"PostgreSQL",
	"Redis",
	"Prisma",
	"Drizzle",
	"Kafka",
	"Vert.x",
	"AWS",
	"Vercel",
	"Tailwind",
] as const;

export const learning = ["Go", "Rust"] as const;

export const education = {
	degree: "BCA",
	school: "Pune University",
	cgpa: "7.8",
} as const;

export const skillGroups = [
	{ label: "Languages", items: ["Java", "TypeScript", "JavaScript", "Python"] },
	{ label: "Systems", items: ["Node.js", "NestJS", "Express", "Vert.x", "Microservices", "REST", "RPC"] },
	{ label: "AI", items: ["LangGraph", "LangChain", "LangSmith", "RAG", "Tool calling", "LLM evals", "PII masking", "Observability"] },
	{ label: "Data", items: ["PostgreSQL", "MongoDB", "Redis", "ClickHouse", "MySQL", "CDC"] },
	{ label: "Infra", items: ["AWS", "GCP", "Cloudflare", "AWS CDK", "Docker", "Sentry"] },
] as const;

export const interests = ["Distributed systems", "Databases", "Infrastructure", "AI systems"] as const;

export const storyCaptions = [
	"",
	"I'm Prajwal More — I build things across the stack.",
	"Production AI agents that ship to real users.",
	"Distributed systems engineered for scale.",
	"Tuned from 487 ms down to 64 ms.",
	"End to end, from schema to production.",
] as const;

export const THEME_KEY = "theme";

export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_KEY}");var d=s!=="light";var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

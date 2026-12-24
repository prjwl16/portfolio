import { Product } from "@/types/products";

export const projects: Product[] = [
	{
		title: "Dear Patient",
		note: "AI-powered WhatsApp-first digital nurse and multi-tenant clinic OS",
		description:
			"Dear Patient is a WhatsApp-first digital nurse and multi-tenant clinic OS. It extracts structured medication and follow-up instructions from prescriptions, runs agentic care journeys with LangGraph, tool calling, and RAG, and serves clinics in production.",
		thumbnail: "https://images.unsplash.com/photo-1580281657521-6a42b0a6b2c3?w=800&h=600&fit=crop&crop=center",
		images: [
			"https://images.unsplash.com/photo-1580281657521-6a42b0a6b2c3?w=800&h=600&fit=crop&crop=center",
			"https://images.unsplash.com/photo-1580281657442-bf07f82d4a2f?w=800&h=600&fit=crop&crop=center",
		],
		href: "https://www.dearpatient.in",
		slug: "dear-patient",
		stack: ["LangGraph", "Tool calling", "RAG", "Node.js", "PostgreSQL", "AWS EC2", "Docker"],
		highlights: [
			"WhatsApp-first assistant that extracts structured medication and follow-up instructions from prescriptions and medical documents.",
			"Agentic workflows for medication reminders, patient queries, follow-ups, and clinic-specific care journeys using LangGraph, tool calling, and longitudinal patient context.",
			"Multi-tenant backend for clinics covering patients, visits, prescriptions, medications, reminders, and operational workflows.",
			"Production services on Node.js, PostgreSQL, AWS EC2, and Docker.",
		],
		showLinkPreview: true,
	},
	{
		title: "Clusta.shop",
		description:
			"Clusta.shop is an eCommerce site where small brands and indie creators sell in one place. Shoppers browse collections picked by independent sellers.",
		thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop&crop=center",
		images: [
			"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop&crop=center",
			"https://images.unsplash.com/photo-1561715276-a2d4bcb9c16e?w=800&h=600&fit=crop&crop=center",
		],
		href: "https://clusta.shop/",
		slug: "clusta-shop",
		stack: ["Next.js", "TypeScript", "Prisma", "Tailwind CSS", "Stripe"],
		showLinkPreview: true,
	},
	{
		title: "Sub2x",
		description:
			"Sub2x is a SaaS product for subscription onboarding, retention, and analytics. It tracks user behavior, pricing, and retention.",
		thumbnail: "https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&h=600&fit=crop&crop=center",
		images: [
			"https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&h=600&fit=crop&crop=center",
			"https://images.unsplash.com/photo-1556767576-cfba2d4b6b00?w=800&h=600&fit=crop&crop=center",
		],
		href: "https://sub2x.in/",
		slug: "sub2x",
		stack: ["Next.js", "TypeScript", "Supabase", "Stripe", "PostgreSQL"],
		showLinkPreview: true,
	},
];

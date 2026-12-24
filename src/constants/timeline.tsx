export type Role = {
	company: string;
	title: string;
	date: string;
	dateTime?: string;
	description: string;
	preview?: string[];
	responsibilities: string[];
	stack?: string[];
};

export const timeline: Role[] = [
	{
		company: "Dezy (formerly Smiles.ai)",
		title: "Senior Software Engineer",
		date: "Jul 2026 — Present",
		dateTime: "2026-07",
		description:
			"Senior Software Engineer at Dezy. I ship production AI agents and the operations platform clinics use every day.",
		preview: [
			"Shipped Dezy Assist, a production AI agent used by 200+ staff across 30+ clinics (1,500+ actions/day), cutting routine ops tasks from ~5 min to under 1 min via tool calling over clinic-scoped APIs, a WhatsApp action loop, and pre-model PII masking.",
			"Built its reliability layer: 25+ permissioned tools, schema-validated outputs, versioned prompts with eval-gated releases (300+ cases, 95% pass bar), and per-run Sentry traces (p95 latency under 6s).",
			"Architected Dezy's core ops platform (NestJS, PostgreSQL, React 19, AWS CDK/ECS Fargate/RDS), replacing Retool, serverless, and a MongoDB/DynamoDB split.",
		],
		responsibilities: [
			"Shipped Dezy Assist, a production AI agent used by 200+ staff across 30+ clinics (1,500+ actions/day), cutting routine ops tasks from ~5 min to under 1 min via tool calling over clinic-scoped APIs, a WhatsApp action loop, and pre-model PII masking.",
			"Built its reliability layer: 25+ permissioned tools, schema-validated outputs, versioned prompts with eval-gated releases (300+ cases, 95% pass bar), and per-run Sentry traces (p95 latency under 6s).",
			"Architected Dezy's core ops platform (NestJS, PostgreSQL, React 19, AWS CDK/ECS Fargate/RDS), replacing Retool, serverless, and a MongoDB/DynamoDB split.",
			"Led a zero-downtime migration via dual-run CDC (MongoDB/DynamoDB → PostgreSQL) with backfills across millions of rows, reconciliation, and a single write-back path.",
			"Modelled domain modules (patients, leads, appointments, treatment plans, payments, tickets, ERP) with clinic-scoped RBAC, approval routing, durable refunds (Cashgram), and messaging (Exotel, Gallabox, WhatsApp).",
		],
		stack: ["TypeScript", "NestJS", "React 19", "PostgreSQL", "Redis", "AWS CDK", "LLM Agents", "Evals"],
	},
	{
		company: "Flipkart",
		title: "Software Development Engineer - I",
		date: "Jun 2025 — Jun 2026",
		dateTime: "2025-06",
		description: "Software Development Engineer on Flipkart's checkout ecosystem, including Big Billion Days peak traffic.",
		preview: [
			"Cut checkout API average latency from 487 ms to 64 ms and p99 event-loop latency from ~20 ms to 2.5 ms.",
			"Built and operated backend services for Flipkart's checkout ecosystem through Big Billion Days peak traffic.",
			"Identified an SMS-spoofing vulnerability in the UPI checkout flow and implemented device-level verification to block fraudulent transactions.",
		],
		responsibilities: [
			"Cut checkout API average latency from 487 ms to 64 ms and p99 event-loop latency from ~20 ms to 2.5 ms.",
			"Built and operated backend services for Flipkart's checkout ecosystem through Big Billion Days peak traffic.",
			"Identified an SMS-spoofing vulnerability in the UPI checkout flow and implemented device-level verification to block fraudulent transactions.",
		],
		stack: ["Java", "Redis", "MySQL", "PostgreSQL", "Kubernetes", "AWS", "GCP", "Distributed Systems"],
	},
	{
		company: "Cleartrip",
		title: "Software Development Engineer - I",
		date: "Feb 2023 — Jun 2025",
		dateTime: "2023-02",
		description: "Software Development Engineer on Cleartrip for Work, in Bengaluru.",
		preview: [
			"Built high-throughput REST and RPC services in Java and Vert.x for Cleartrip for Work.",
			"Led HRMS integrations (Zoho People, PeopleStrong, Darwinbox) and built a reusable integration framework for enterprise onboarding and org sync.",
		],
		responsibilities: [
			"Built high-throughput REST and RPC services in Java and Vert.x for Cleartrip for Work.",
			"Led HRMS integrations (Zoho People, PeopleStrong, Darwinbox) and built a reusable integration framework for enterprise onboarding and org sync.",
		],
		stack: ["Java", "Vert.x", "REST", "RPC", "Redis", "MySQL", "Message Queues"],
	},
];

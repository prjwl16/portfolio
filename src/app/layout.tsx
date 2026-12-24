import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ExperienceShell } from "@/components/experience/ExperienceShell";
import { ogImage, profile, socials, themeInitScript } from "@/constants/site";

const inter = Inter({
	subsets: ["latin"],
	display: "swap",
	variable: "--font-sans",
});

export const metadata: Metadata = {
	metadataBase: new URL(profile.url),
	title: {
		default: profile.name,
		template: `%s · ${profile.name}`,
	},
	description: profile.description,
	authors: [{ name: profile.name, url: profile.url }],
	openGraph: {
		title: profile.name,
		description: profile.description,
		url: profile.url,
		siteName: profile.name,
		locale: "en_IN",
		type: "website",
		images: [ogImage],
	},
	twitter: {
		card: "summary",
		title: profile.name,
		description: profile.description,
		images: ["/og.jpg"],
		creator: "@prjwl_16",
	},
};

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#e6e3df" },
		{ media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
	],
};

const jsonLd = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: profile.name,
	jobTitle: "Senior Software Engineer",
	email: profile.email,
	description: profile.description,
	image: `${profile.url}/og.jpg`,
	alumniOf: {
		"@type": "EducationalOrganization",
		name: "Pune University",
	},
	url: profile.url,
	homeLocation: {
		"@type": "Place",
		name: profile.location,
	},
	worksFor: {
		"@type": "Organization",
		name: "Dezy",
	},
	sameAs: socials.map((item) => item.href),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" className={`dark ${inter.variable}`} suppressHydrationWarning>
			<body className="min-h-dvh bg-bg font-sans text-ink antialiased">
				<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
				<a href="#content" className="skip-link">
					Skip to content
				</a>
				<main id="content" tabIndex={-1} className="outline-none">
					<ExperienceShell>{children}</ExperienceShell>
				</main>
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
				<Analytics />
				<SpeedInsights />
			</body>
		</html>
	);
}

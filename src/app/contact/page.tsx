import type { Metadata } from "next";
import { Container } from "@/components/site/Container";
import { PageHeader } from "@/components/site/PageHeader";
import { ogImage, profile, socials } from "@/constants/site";

export const metadata: Metadata = {
	title: "Contact",
	description: `Contact Prajwal More by email at ${profile.email}. LinkedIn, GitHub, X, Instagram, and LeetCode.`,
	alternates: { canonical: "/contact" },
	openGraph: { url: "/contact", images: [ogImage] },
};

export default function ContactPage() {
	return (
		<Container>
			<PageHeader title="Contact" lede="Email is the best way to reach me." />

			<h2 className="text-sm font-medium text-muted">Email</h2>
			<p className="mt-2">
				<a href={`mailto:${profile.email}`}>{profile.email}</a>
				<span aria-hidden> · </span>
				<a href={profile.resumeHref} target="_blank" rel="noopener noreferrer">
					Resume
					<span className="sr-only"> (opens in a new tab)</span>
				</a>
			</p>

			<h2 className="mt-10 text-sm font-medium text-muted">Elsewhere</h2>
			<ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
				{socials.map((item) => (
					<li key={item.href}>
						<a href={item.href} target="_blank" rel="noopener noreferrer">
							{item.label}
							<span className="sr-only"> (opens in a new tab)</span>
						</a>
					</li>
				))}
			</ul>

			<p className="mt-8 text-muted">{profile.location}</p>
		</Container>
	);
}

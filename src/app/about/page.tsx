import type { Metadata } from "next";
import { Container } from "@/components/site/Container";
import { PageHeader } from "@/components/site/PageHeader";
import { SkillGroups } from "@/components/site/SkillGroups";
import { education, learning, ogImage, profile, socials } from "@/constants/site";

export const metadata: Metadata = {
	title: "About",
	description: "About Prajwal More, an engineer in Bengaluru. I build things across the stack — AI agents and distributed systems, end to end.",
	alternates: { canonical: "/about" },
	openGraph: { url: "/about", images: [ogImage] },
};

export default function AboutPage() {
	return (
		<Container>
			<PageHeader
				title="About"
				lede="I'm an engineer in Bengaluru. I build things across the stack — AI agents and distributed systems, end to end."
			/>

			<div className="space-y-4">
				<p>
					Since July 2026 I have been a Senior Software Engineer at Dezy, where I ship production AI agents and the operations platform clinics use
					every day. Before that I worked on checkout at Flipkart, and on Cleartrip for Work.
				</p>
				<p>Most of my time goes to distributed systems, databases, infrastructure, and AI systems.</p>
			</div>

			<h2 className="mt-16 text-xl font-semibold tracking-tight">Skills</h2>
			<SkillGroups />
			<p className="mt-4 text-soft">I&apos;m learning {learning.join(" and ")}.</p>

			<h2 className="mt-16 text-xl font-semibold tracking-tight">Education</h2>
			<p className="mt-3 text-soft">
				{education.degree}, {education.school}
				<span className="text-muted"> · {education.cgpa} CGPA</span>
			</p>

			<h2 className="mt-16 text-xl font-semibold tracking-tight">Elsewhere</h2>
			<ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
				{socials.map((item) => (
					<li key={item.href}>
						<a href={item.href} target="_blank" rel="noopener noreferrer">
							{item.label}
							<span className="sr-only"> (opens in a new tab)</span>
						</a>
					</li>
				))}
				<li>
					<a href={profile.resumeHref} target="_blank" rel="noopener noreferrer">
						Resume
						<span className="sr-only"> (opens in a new tab)</span>
					</a>
				</li>
			</ul>
		</Container>
	);
}

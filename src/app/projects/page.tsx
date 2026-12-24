import type { Metadata } from "next";
import { Container } from "@/components/site/Container";
import { ogImage } from "@/constants/site";
import { PageHeader } from "@/components/site/PageHeader";
import { ProjectList } from "@/components/site/ProjectList";

export const metadata: Metadata = {
	title: "Projects",
	description: "Projects by Prajwal More: Dear Patient, Clusta.shop, and Sub2x.",
	alternates: { canonical: "/projects" },
	openGraph: { url: "/projects", images: [ogImage] },
};

export default function ProjectsPage() {
	return (
		<Container>
			<PageHeader title="Projects" lede="Dear Patient, and other things I have built." />
			<ProjectList detailed />
		</Container>
	);
}

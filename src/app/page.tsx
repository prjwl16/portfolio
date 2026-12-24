import type { Metadata } from "next";
import { HomeExperience } from "@/components/experience/HomeExperience";
import { ogImage, profile } from "@/constants/site";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
	description: profile.description,
	openGraph: { url: "/", images: [ogImage] },
};

export default function Home() {
	return <HomeExperience />;
}

import Link from "next/link";
import { Container } from "@/components/site/Container";

export default function NotFound() {
	return (
		<Container>
			<h1>This page isn&apos;t here.</h1>
			<p className="lede">The link may be old, or the page was never published.</p>
			<p>
				<Link href="/">Back home</Link>
			</p>
		</Container>
	);
}

import { projects } from "@/constants/projects";

export function ProjectList({ detailed = false }: { detailed?: boolean }) {
	return (
		<ol className="entry-list">
			{projects.map((project) => (
				<li key={project.slug}>
					<h3>
						{project.href ? (
							<a href={project.href} target="_blank" rel="noopener noreferrer">
								{project.title}
								<span className="sr-only"> (opens in a new tab)</span>
							</a>
						) : (
							project.title
						)}
					</h3>
					{project.note ? <p className="entry-role">{project.note}</p> : null}
					<p className="mt-2 text-soft">{project.description}</p>
					{detailed && project.highlights && project.highlights.length > 0 ? (
						<ul>
							{project.highlights.map((highlight) => (
								<li key={highlight}>{highlight}</li>
							))}
						</ul>
					) : null}
					{project.stack && project.stack.length > 0 ? <p className="entry-stack">{project.stack.join(" · ")}</p> : null}
				</li>
			))}
		</ol>
	);
}

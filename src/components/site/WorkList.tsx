import { timeline } from "@/constants/timeline";

export function WorkList({ detailed = false, limit }: { detailed?: boolean; limit?: number }) {
	const items = typeof limit === "number" ? timeline.slice(0, limit) : timeline;

	return (
		<ol className="entry-list">
			{items.map((item) => {
				const bullets = detailed ? item.responsibilities : item.preview ?? [];
				return (
					<li key={`${item.company}-${item.date}`}>
						<div className="entry-head">
							<h3>{item.company}</h3>
							<p>{item.dateTime ? <time dateTime={item.dateTime}>{item.date}</time> : item.date}</p>
						</div>
						<p className="entry-role">{item.title}</p>
						{item.description ? <p className="mt-3 text-soft">{item.description}</p> : null}
						{bullets.length > 0 ? (
							<ul>
								{bullets.map((responsibility) => (
									<li key={responsibility}>{responsibility}</li>
								))}
							</ul>
						) : null}
						{item.stack && item.stack.length > 0 ? <p className="entry-stack">Stack: {item.stack.join(", ")}.</p> : null}
					</li>
				);
			})}
		</ol>
	);
}

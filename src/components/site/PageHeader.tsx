export function PageHeader({ title, lede }: { title: string; lede?: React.ReactNode }) {
	return (
		<header className="mb-10">
			<h1>{title}</h1>
			{lede ? <div className="lede">{lede}</div> : null}
		</header>
	);
}

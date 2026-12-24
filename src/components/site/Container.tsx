import { cn } from "@/lib/cn";

export function Container({
	children,
	className,
}: {
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<div className={cn("page-shell", className)}>
			<div className="page-shell-inner">{children}</div>
		</div>
	);
}

"use client";

import * as React from "react";
import { cn } from "@workspace/ui/lib/utils";

interface NumericAddonInputProps {
	id?: string;
	ariaLabel: string;
	value: number;
	min?: number;
	max?: number;
	step?: number;
	allowDecimal?: boolean;
	prefix?: string;
	suffix?: string;
	onValueChange: (next: number) => void;
	inputRef?: React.RefObject<HTMLInputElement | null>;
	className?: string;
}

/**
 * Clean flex-based numeric input with non-overlapping prefix/suffix badges
 * and natural typing/backspacing without native browser spinner collisions.
 */
export function NumericAddonInput({
	id,
	ariaLabel,
	value,
	min = 0,
	max = 10000000,
	allowDecimal = true,
	prefix,
	suffix,
	onValueChange,
	inputRef,
	className,
}: NumericAddonInputProps) {
	const [draft, setDraft] = React.useState<string>(() => String(value));
	const [isFocused, setIsFocused] = React.useState(false);

	React.useEffect(() => {
		if (!isFocused) {
			setDraft(String(value));
		}
	}, [value, isFocused]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const raw = e.target.value;
		const pattern = allowDecimal ? /^[0-9]*\.?[0-9]*$/ : /^[0-9]*$/;
		if (!pattern.test(raw)) return;

		setDraft(raw);
		if (raw === "" || raw === ".") return;

		const parsed = Number(raw);
		if (Number.isFinite(parsed)) {
			onValueChange(Math.min(max, Math.max(0, parsed)));
		}
	};

	const handleBlur = () => {
		setIsFocused(false);
		const parsed = Number(draft);
		if (!Number.isFinite(parsed) || draft.trim() === "" || draft === ".") {
			const fallback = Math.max(min, value);
			setDraft(String(fallback));
			onValueChange(fallback);
			return;
		}
		const clamped = Math.min(max, Math.max(min, parsed));
		setDraft(String(clamped));
		onValueChange(clamped);
	};

	return (
		<div
			className={cn(
				"flex h-11 w-full items-stretch overflow-hidden rounded-lg border border-border/80 bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
				className
			)}
		>
			{prefix && (
				<span className="flex shrink-0 items-center border-r border-border/60 bg-muted/45 px-3 font-mono text-xs font-semibold text-muted-foreground select-none">
					{prefix}
				</span>
			)}
			<input
				ref={inputRef}
				id={id}
				type="text"
				inputMode={allowDecimal ? "decimal" : "numeric"}
				aria-label={ariaLabel}
				value={draft}
				onFocus={(e) => {
					setIsFocused(true);
					e.currentTarget.select();
				}}
				onChange={handleChange}
				onBlur={handleBlur}
				className="min-w-0 flex-1 bg-transparent px-3 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground"
			/>
			{suffix && (
				<span className="flex shrink-0 items-center border-l border-border/60 bg-muted/45 px-3 font-mono text-xs text-muted-foreground select-none">
					{suffix}
				</span>
			)}
		</div>
	);
}

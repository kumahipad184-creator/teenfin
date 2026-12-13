import React, { forwardRef } from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@glide/cn";

export const RadioGroup = forwardRef<
	React.ElementRef<typeof RadioGroupPrimitive.Root>,
	React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => <RadioGroupPrimitive.Root ref={ref} data-slot="radio-group" className={cn("grid gap-2", className)} {...props} />);
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;

export const RadioGroupItem = forwardRef<
	React.ElementRef<typeof RadioGroupPrimitive.Item>,
	React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(({ className, ...props }, ref) => (
	<RadioGroupPrimitive.Item
		ref={ref}
		data-slot="radio-group-item"
		className={cn(
			"cursor-pointer aspect-square h-4 w-4 shrink-0 rounded-full border border-border-strong",
			"transition-colors duration-100 hover:border-primary",
			"outline-none focus-visible:border-focus-ring",
			"focus-visible:ring-focus-ring/50 focus-visible:ring-[3px]",
			"data-[state=checked]:not-aria-invalid:border-accent",
			"data-[state=checked]:bg-accent",
			"disabled:cursor-not-allowed disabled:opacity-50",
			"aria-invalid:border-error aria-invalid:ring-error/20",
			className,
		)}
		{...props}
	>
		<RadioGroupPrimitive.Indicator data-slot="radio-group-indicator" className="flex h-full w-full items-center justify-center">
			<span className="block size-1.5 rounded-full bg-accent-fg" />
		</RadioGroupPrimitive.Indicator>
	</RadioGroupPrimitive.Item>
));
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;

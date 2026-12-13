import React, { forwardRef } from "react";
import { cn } from "@glide/cn";

export type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> & {
	size?: "sm" | "default";
};

const inputClass =
	"flex w-full rounded-md border border-border bg-inset px-3 py-2 text-sm " +
	"data-[size=default]:h-9 data-[size=sm]:h-8 " +
	"placeholder:text-tertiary " +
	"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring " +
	"disabled:cursor-not-allowed disabled:opacity-50 " +
	"aria-invalid:border-error aria-invalid:ring-error/20";

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, type, size = "default", ...props }, ref) => (
	<input type={type} ref={ref} data-slot="input" data-size={size} className={cn(inputClass, className)} {...props} />
));
Input.displayName = "Input";

// DropdownMenu — Radix menu on desktop, vaul bottom sheet on phones.
import React, { createContext, forwardRef, useContext, useEffect, useState } from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Drawer as VaulDrawer } from "vaul";
import { cn } from "@glide/cn";
import { haptic } from "./Haptic";

const DESKTOP_QUERY = "(min-width: 768px)";

function useIsDesktop(): boolean {
	const [isDesktop, setIsDesktop] = useState(() =>
		typeof window !== "undefined" ? window.matchMedia(DESKTOP_QUERY).matches : true,
	);
	useEffect(() => {
		const mq = window.matchMedia(DESKTOP_QUERY);
		const onChange = () => setIsDesktop(mq.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);
	return isDesktop;
}

const MobileSheetContext = createContext(false);

type DropdownRootProps = React.ComponentProps<typeof DropdownMenuPrimitive.Root>;

export function DropdownMenu(props: DropdownRootProps) {
	const isDesktop = useIsDesktop();
	if (isDesktop) return <DropdownMenuPrimitive.Root {...props} />;
	return (
		<MobileSheetContext.Provider value={true}>
			<VaulDrawer.Root {...props} />
		</MobileSheetContext.Provider>
	);
}

export const DropdownMenuTrigger = forwardRef<
	React.ElementRef<typeof DropdownMenuPrimitive.Trigger>,
	React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>
>((props, ref) => {
	const isMobile = useContext(MobileSheetContext);
	return isMobile ? <VaulDrawer.Trigger ref={ref} {...props} /> : <DropdownMenuPrimitive.Trigger ref={ref} {...props} />;
});
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

export const DropdownMenuContent = forwardRef<
	React.ElementRef<typeof DropdownMenuPrimitive.Content>,
	React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, children, ...props }, ref) => {
	const isMobile = useContext(MobileSheetContext);
	if (!isMobile) {
		return (
			<DropdownMenuPrimitive.Portal>
				<DropdownMenuPrimitive.Content
					ref={ref}
					data-slot="dropdown-menu-content"
					sideOffset={sideOffset}
					className={cn(
						"z-50 min-w-[8rem] overflow-hidden rounded-lg border border-border bg-raised p-1 text-primary shadow-md",
						"data-[state=open]:animate-popover-in data-[state=closed]:animate-popover-out",
						className,
					)}
					{...props}
				>
					{children}
				</DropdownMenuPrimitive.Content>
			</DropdownMenuPrimitive.Portal>
		);
	}
	return (
		<VaulDrawer.Portal>
			<VaulDrawer.Overlay className="fixed inset-0 z-50 bg-black/60" />
			<VaulDrawer.Content
				ref={ref}
				data-slot="dropdown-menu-content"
				className={cn(
					"fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-2xl border-t border-border-weak bg-raised text-primary shadow-lg outline-none",
					"max-h-[90dvh]",
					className,
					"w-full max-w-full min-w-0",
				)}
			>
				<div aria-hidden className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-border-strong" />
				<VaulDrawer.Title className="sr-only">Menu</VaulDrawer.Title>
				<div
					className="flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain px-2 py-2"
					style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
				>
					{children}
				</div>
			</VaulDrawer.Content>
		</VaulDrawer.Portal>
	);
});
DropdownMenuContent.displayName = "DropdownMenuContent";

export const DropdownMenuItem = forwardRef<
	React.ElementRef<typeof DropdownMenuPrimitive.Item>,
	React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & { variant?: "default" | "destructive" }
>(({ className, variant = "default", onSelect, onClick, children, ...props }, ref) => {
	const isMobile = useContext(MobileSheetContext);
	if (!isMobile) {
		return (
			<DropdownMenuPrimitive.Item
				ref={ref}
				data-slot="dropdown-menu-item"
				data-variant={variant}
				onSelect={(event) => {
					haptic("selection");
					onSelect?.(event);
				}}
				onClick={onClick}
				className={cn(
					"relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors",
					"[&>svg]:size-4 [&>svg]:shrink-0",
					"focus:bg-inset focus:text-primary",
					"data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
					"data-[variant=destructive]:text-error-ink",
					className,
				)}
				{...props}
			>
				{children}
			</DropdownMenuPrimitive.Item>
		);
	}
	return (
		<VaulDrawer.Close asChild>
			<button
				ref={ref as React.Ref<HTMLButtonElement>}
				type="button"
				data-slot="dropdown-menu-item"
				data-variant={variant}
				onClick={(e) => {
					haptic("selection");
					(onClick as React.MouseEventHandler<HTMLButtonElement> | undefined)?.(e);
					onSelect?.(e.nativeEvent);
				}}
				className={cn(
					"relative flex w-full cursor-pointer select-none items-center gap-3 rounded-md px-3 py-3 text-left text-sm outline-none transition-colors",
					"[&>svg]:size-5 [&>svg]:shrink-0",
					"active:bg-inset focus:bg-inset focus:text-primary",
					"data-[variant=destructive]:text-error-ink",
					className,
				)}
				{...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
			>
				{children}
			</button>
		</VaulDrawer.Close>
	);
});
DropdownMenuItem.displayName = "DropdownMenuItem";

export const DropdownMenuLabel = forwardRef<
	React.ElementRef<typeof DropdownMenuPrimitive.Label>,
	React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(({ className, ...props }, ref) => {
	const isMobile = useContext(MobileSheetContext);
	if (isMobile) {
		return (
			<div
				ref={ref as React.Ref<HTMLDivElement>}
				data-slot="dropdown-menu-label"
				className={cn("px-3 pt-3 pb-1 text-xs font-medium text-secondary", className)}
				{...(props as React.HTMLAttributes<HTMLDivElement>)}
			/>
		);
	}
	return <DropdownMenuPrimitive.Label ref={ref} data-slot="dropdown-menu-label" className={cn("px-2 py-1.5 text-xs font-semibold", className)} {...props} />;
});
DropdownMenuLabel.displayName = "DropdownMenuLabel";

export const DropdownMenuSeparator = forwardRef<
	React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
	React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => {
	const isMobile = useContext(MobileSheetContext);
	if (isMobile) {
		return (
			<div
				ref={ref as React.Ref<HTMLDivElement>}
				role="separator"
				className={cn("my-1 h-px bg-border", className)}
				{...(props as React.HTMLAttributes<HTMLDivElement>)}
			/>
		);
	}
	return <DropdownMenuPrimitive.Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
});
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

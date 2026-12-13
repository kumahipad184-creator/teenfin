// ProfileMenu — the signed-in person's picture in the header, opening a menu
// with their name, email, settings and Sign out.
import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Settings } from "lucide-react";
import { Media } from "./Media";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./DropdownMenu";
import { useProfile } from "../lib/api";
import { signOut } from "../lib/auth";
import { useI18n } from "../lib/i18n";

export function ProfileMenu() {
	const { t } = useI18n();
	const navigate = useNavigate();
	const { data } = useProfile();
	const user = data?.user;
	if (!user) return null;
	const name = user.display_name?.trim() || user.email;
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				aria-label="Account"
				className="cursor-pointer rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-focus-ring/50"
			>
				<Media initials={name} shape="circle" size="sm" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="min-w-56">
				<DropdownMenuLabel className="flex flex-col gap-0.5">
					{user.display_name && <span className="truncate text-sm font-semibold text-primary">{user.display_name}</span>}
					<span className="truncate text-xs font-normal text-secondary">{user.email}</span>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuItem onSelect={() => navigate("/settings")}>
					<Settings /> {t("nav_settings")}
				</DropdownMenuItem>
				<DropdownMenuItem onSelect={() => signOut()}>
					<LogOut /> {t("auth_sign_out")}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

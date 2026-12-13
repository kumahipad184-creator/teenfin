import React from "react";
import { useI18n } from "../lib/i18n";
import { useAcademy } from "../lib/api";
import { Skeleton } from "../lib/ui";
import { ModuleCard } from "../components/ModuleCard";

export default function AcademyPage() {
	const { t } = useI18n();
	const { data: modules } = useAcademy();

	return (
		<div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-16">
			<p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-ink">{t("academy_eyebrow")}</p>
			<h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{t("academy_home_title")}</h1>
			<p className="mt-3 max-w-2xl text-base leading-7 text-secondary">{t("academy_sub")}</p>
			<div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
				{!modules
					? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 w-full" />)
					: modules.map((m) => <ModuleCard key={m.id} m={m} />)}
			</div>
		</div>
	);
}

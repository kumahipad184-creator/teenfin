import { useQuery } from "@tanstack/react-query";
import type { LessonDetail } from "./api";

export function useLesson(id: string | undefined) {
	return useQuery<LessonDetail | null>({
		queryKey: ["lesson", id],
		enabled: !!id,
		queryFn: async () => {
			const r = await fetch(`/app-api/lessons/${id}`);
			if (r.status === 404) return null;
			if (!r.ok) throw new Error(String(r.status));
			return r.json();
		},
	});
}

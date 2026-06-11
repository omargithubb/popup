import { useQuery } from "@tanstack/react-query";

export function usePendingSurveys(enabled) {
  return useQuery({
    queryKey: ["admin-pending-surveys"],
    enabled,
    queryFn: async () => {
      const response = await fetch("/api/admin/surveys?status=pending");
      if (!response.ok) {
        throw new Error("Failed to fetch pending surveys");
      }
      return response.json();
    },
    refetchInterval: enabled ? 8000 : false,
  });
}

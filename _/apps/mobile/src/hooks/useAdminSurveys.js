import { useQuery } from "@tanstack/react-query";

export function useAdminSurveys(enabled) {
  return useQuery({
    queryKey: ["admin-surveys"],
    enabled,
    queryFn: async () => {
      const response = await fetch("/api/admin/surveys");
      if (!response.ok) {
        throw new Error("Failed to fetch admin surveys");
      }
      return response.json();
    },
    refetchInterval: enabled ? 8000 : false,
  });
}

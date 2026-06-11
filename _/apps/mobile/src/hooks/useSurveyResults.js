import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function useSurveyResults(id) {
  return useQuery({
    queryKey: ["survey-results", id],
    enabled: !!id,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const response = await fetchWithSession(`/api/surveys/${id}/results`);
      if (!response.ok) {
        throw new Error("Failed to fetch survey results");
      }
      return response.json();
    },
  });
}

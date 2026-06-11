import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function usePoliticalQuestionBank(enabled, topic = "politics") {
  const topicKey =
    typeof topic === "string" && topic.trim() ? topic.trim() : "politics";

  return useQuery({
    queryKey: ["admin-question-bank", { topic: topicKey }],
    enabled,
    queryFn: async () => {
      const response = await fetchWithSession(
        `/api/admin/political-question-bank?topic=${encodeURIComponent(topicKey)}`,
      );
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/admin/political-question-bank, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
    refetchInterval: enabled ? 30000 : false,
  });
}

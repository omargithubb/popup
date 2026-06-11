import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function usePoliticalQuestionDispatchSettings(
  enabled,
  topic = "politics",
) {
  const topicKey =
    typeof topic === "string" && topic.trim() ? topic.trim() : "politics";

  return useQuery({
    queryKey: ["admin-question-bank-dispatch-settings", { topic: topicKey }],
    enabled,
    queryFn: async () => {
      const response = await fetchWithSession(
        `/api/admin/political-question-bank/dispatch-settings?topic=${encodeURIComponent(topicKey)}`,
      );
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/admin/political-question-bank/dispatch-settings, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
    refetchInterval: enabled ? 60000 : false,
  });
}

export function usePoliticalBankDispatchPreview(
  enabled,
  { force = true, topic = "politics" } = {},
) {
  const topicKey =
    typeof topic === "string" && topic.trim() ? topic.trim() : "politics";

  return useQuery({
    queryKey: [
      "admin-question-bank-dispatch-preview",
      { force: Boolean(force), topic: topicKey },
    ],
    enabled,
    queryFn: async () => {
      const response = await fetchWithSession(
        "/api/surveys/political-bank-dispatch",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: topicKey,
            force: Boolean(force),
            dryRun: true,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/surveys/political-bank-dispatch (dryRun), the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    refetchInterval: enabled ? 60000 : false,
  });
}

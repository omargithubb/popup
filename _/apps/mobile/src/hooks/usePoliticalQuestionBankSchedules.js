import { Alert } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function useScheduledPoliticalBankDispatches(
  enabled,
  topic = "politics",
) {
  const topicKey =
    typeof topic === "string" && topic.trim() ? topic.trim() : "politics";

  return useQuery({
    queryKey: ["admin-question-bank-scheduled", { topic: topicKey }],
    enabled,
    queryFn: async () => {
      const response = await fetchWithSession(
        `/api/admin/political-question-bank/scheduled?topic=${encodeURIComponent(topicKey)}`,
      );
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/admin/political-question-bank/scheduled, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
    refetchInterval: enabled ? 60000 : false,
  });
}

export function useCancelScheduledPoliticalBankDispatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }) => {
      const sid = Number(id);
      if (!Number.isFinite(sid)) {
        throw new Error("Invalid schedule id.");
      }

      const response = await fetchWithSession(
        `/api/admin/political-question-bank/scheduled/${sid}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When deleting /api/admin/political-question-bank/scheduled/${sid}, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank-scheduled"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank-dispatch-settings"],
      });
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not cancel that scheduled send.");
    },
  });
}

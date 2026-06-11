import { Alert } from "react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function useAddPoliticalBankQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ baseText, options, format, topic = "politics" }) => {
      const topicKey =
        typeof topic === "string" && topic.trim() ? topic.trim() : "politics";

      const response = await fetchWithSession(
        "/api/admin/political-question-bank",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ baseText, options, format, topic: topicKey }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/admin/political-question-bank, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: async (_data, variables) => {
      const topicKey =
        typeof variables?.topic === "string" && variables.topic.trim()
          ? variables.topic.trim()
          : "politics";

      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank-dispatch-preview", { topic: topicKey }],
      });
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not add that question. Try again.");
    },
  });
}

export function useUpdateCountryLeader() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ country, leaderName }) => {
      const response = await fetchWithSession(
        "/api/admin/political-question-bank",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country, leaderName }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When putting /api/admin/political-question-bank, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank"],
      });
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not update leader. Try again.");
    },
  });
}

export function useDeletePoliticalBankQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }) => {
      const qid = Number(id);
      if (!Number.isFinite(qid)) {
        throw new Error("Invalid question id.");
      }

      const response = await fetchWithSession(
        "/api/admin/political-question-bank",
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: qid }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When deleting /api/admin/political-question-bank, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank-dispatch-preview"],
      });
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not delete that question. Try again.");
    },
  });
}

// NOTE: legacy helper (kept for compatibility). Not used in the new “send without create” flow.
export function useCreateSurveyFromBankQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status = "pending", expiresInHours = 24 }) => {
      const response = await fetchWithSession(
        `/api/admin/political-question-bank/${id}/create-survey`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, expiresInHours }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/admin/political-question-bank/${id}/create-survey, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-pending-surveys"],
      });
    },
    onError: (e) => {
      console.error(e);
      Alert.alert(
        "Error",
        "Could not create a survey from that bank question. Check that your country is set in Profile and that the bank question has answer options.",
      );
    },
  });
}

export function useUpdatePoliticalDispatchSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ topic = "politics", intervalMonths, enabled }) => {
      const topicKey =
        typeof topic === "string" && topic.trim() ? topic.trim() : "politics";

      const response = await fetchWithSession(
        `/api/admin/political-question-bank/dispatch-settings?topic=${encodeURIComponent(topicKey)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ intervalMonths, enabled }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When putting /api/admin/political-question-bank/dispatch-settings, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: async (_data, variables) => {
      const topicKey =
        typeof variables?.topic === "string" && variables.topic.trim()
          ? variables.topic.trim()
          : "politics";

      await queryClient.invalidateQueries({
        queryKey: [
          "admin-question-bank-dispatch-settings",
          { topic: topicKey },
        ],
      });
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not save auto-send settings. Try again.");
    },
  });
}

export function useRunPoliticalBankDispatch() {
  return useMutation({
    mutationFn: async ({ topic = "politics", force, dryRun } = {}) => {
      const topicKey =
        typeof topic === "string" && topic.trim() ? topic.trim() : "politics";

      const response = await fetchWithSession(
        "/api/surveys/political-bank-dispatch",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: topicKey,
            force: Boolean(force),
            dryRun: Boolean(dryRun),
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/surveys/political-bank-dispatch, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not run the dispatcher. Try again.");
    },
  });
}

export function usePreviewPoliticalBankQuestionDispatch() {
  return useMutation({
    mutationFn: async ({ id, country }) => {
      const qid = Number(id);
      if (!Number.isFinite(qid)) {
        throw new Error("Invalid question id.");
      }

      const body = {
        dryRun: true,
        country:
          typeof country === "string" && country.trim()
            ? country.trim()
            : undefined,
      };

      const response = await fetchWithSession(
        `/api/admin/political-question-bank/${qid}/dispatch`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/admin/political-question-bank/${qid}/dispatch (dryRun), the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not preview recipients.");
    },
  });
}

export function useSendPoliticalBankQuestionNow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, country }) => {
      const qid = Number(id);
      if (!Number.isFinite(qid)) {
        throw new Error("Invalid question id.");
      }

      const response = await fetchWithSession(
        `/api/admin/political-question-bank/${qid}/dispatch`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            dryRun: false,
            country:
              typeof country === "string" && country.trim()
                ? country.trim()
                : undefined,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/admin/political-question-bank/${qid}/dispatch, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["surveys"] });
      await queryClient.invalidateQueries({ queryKey: ["surveys", "live"] });
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank-dispatch-preview"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank-scheduled"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["admin-question-bank-dispatch-settings"],
      });
    },
    onError: (e) => {
      console.error(e);
      Alert.alert("Error", "Could not send that question.");
    },
  });
}

export function useSchedulePoliticalBankQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, sendAt, country }) => {
      const qid = Number(id);
      if (!Number.isFinite(qid)) {
        throw new Error("Invalid question id.");
      }

      const response = await fetchWithSession(
        `/api/admin/political-question-bank/${qid}/dispatch`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sendAt,
            country:
              typeof country === "string" && country.trim()
                ? country.trim()
                : undefined,
          }),
        },
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/admin/political-question-bank/${qid}/dispatch (schedule), the response was [${response.status}] ${response.statusText}: ${text}`,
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
      Alert.alert("Error", "Could not schedule that question.");
    },
  });
}

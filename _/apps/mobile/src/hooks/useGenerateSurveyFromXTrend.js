import { useMutation } from "@tanstack/react-query";
import { Alert } from "react-native";
import { fetchWithSession } from "@/utils/session";

function pickRetryAfterSeconds({ headerValue, bodyValue }) {
  const headerNum = Number(headerValue);
  if (Number.isFinite(headerNum) && headerNum > 0) {
    return Math.min(Math.max(Math.floor(headerNum), 1), 120);
  }

  const bodyNum = Number(bodyValue);
  if (Number.isFinite(bodyNum) && bodyNum > 0) {
    return Math.min(Math.max(Math.floor(bodyNum), 1), 120);
  }

  return null;
}

export function useGenerateSurveyFromXTrend() {
  return useMutation({
    mutationFn: async ({ trend, numOptions }) => {
      const response = await fetchWithSession(
        "/api/surveys/generate-from-x-trend",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ trend, numOptions }),
        },
      );

      if (!response.ok) {
        const text = await response.text();

        let apiError = "";
        let retryAfterSecondsFromBody = null;
        try {
          const parsed = JSON.parse(text);
          apiError = typeof parsed?.error === "string" ? parsed.error : "";
          retryAfterSecondsFromBody = parsed?.retryAfterSeconds;
        } catch {
          // ignore
        }

        if (response.status === 401) {
          throw new Error(
            apiError ||
              "You need to sign in again before using this admin tool.",
          );
        }

        if (response.status === 403) {
          throw new Error(apiError || "This tool is for admin users only.");
        }

        if (response.status === 429) {
          const retryAfterSeconds = pickRetryAfterSeconds({
            headerValue: response.headers.get("retry-after"),
            bodyValue: retryAfterSecondsFromBody,
          });

          const waitText = retryAfterSeconds
            ? ` Please wait ~${retryAfterSeconds}s and try again.`
            : " Please try again in a moment.";

          throw new Error(
            apiError || `AI is busy right now (rate limited).${waitText}`,
          );
        }

        throw new Error(
          `When fetching /api/surveys/generate-from-x-trend, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onError: (error) => {
      console.error(error);
      const message =
        error && typeof error.message === "string" && error.message.trim()
          ? error.message
          : "Could not generate from X trend";
      Alert.alert("Error", message);
    },
  });
}

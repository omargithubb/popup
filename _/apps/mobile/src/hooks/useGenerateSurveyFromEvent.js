/*
 * Sends a selected real-world event to the backend and asks it to generate a poll. 
 */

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

export function useGenerateSurveyFromEvent() {
  return useMutation({
    mutationFn: async ({ event, numOptions = 4 }) => {
      const response = await fetchWithSession(
        "/api/surveys/generate-from-event",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event, numOptions }),
        },
      );

      if (!response.ok) {
        const text = await response.text();

        const lower = String(text || "").toLowerCase();
        const isCloudflareTimeout =
          (lower.includes("cloudflare") &&
            (lower.includes("error 524") ||
              lower.includes("cf-error") ||
              lower.includes("5xx-error-landing"))) ||
          response.status === 524 ||
          response.status === 504;

        if (isCloudflareTimeout) {
          throw new Error(
            "The server took too long to generate a survey for this event. Please try again.",
          );
        }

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
            apiError || "You need to sign in again before using this admin tool.",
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
          apiError ||
            `Could not generate from event [${response.status}]: ${text}`,
        );
      }

      return response.json();
    },
    onError: (error) => {
      console.error(error);
      const message =
        error && typeof error.message === "string" && error.message.trim()
          ? error.message
          : "Could not generate a survey from this event";
      Alert.alert("Error", message);
    },
  });
}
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

function summarizeArticleBodyDebug(debug) {
  const tried = Array.isArray(debug?.tried) ? debug.tried : [];
  if (tried.length === 0) return "";

  const counts = {};
  for (const t of tried) {
    const r = typeof t?.reason === "string" ? t.reason : "unknown";
    counts[r] = (counts[r] || 0) + 1;
  }

  const parts = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${v}`);

  const reasonsLine = parts.length > 0 ? ` Reasons: ${parts.join(", ")}.` : "";

  const allScrapeError =
    tried.length > 0 && tried.every((t) => t?.reason === "scrape_error");
  const scrapeHint = allScrapeError
    ? " It looks like scraping is failing for every source (blocked/quota)."
    : "";

  return `\n\nTried ${tried.length} sources.${reasonsLine}${scrapeHint}`;
}

export function useGenerateSurveyFromTrends() {
  return useMutation({
    mutationFn: async ({ numOptions, topic, geoTarget }) => {
      const response = await fetchWithSession(
        "/api/surveys/generate-from-trends",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ numOptions, topic, geoTarget }),
        },
      );

      if (!response.ok) {
        const text = await response.text();

        // If Cloudflare returns an HTML timeout page (524), don't dump HTML into the UI.
        const lower = String(text || "").toLowerCase();
        const looksLikeCloudflareHtml =
          lower.includes("cloudflare") &&
          (lower.includes("error 524") ||
            lower.includes("errorcode_524") ||
            lower.includes("5xx-error-landing") ||
            lower.includes("cf-error") ||
            lower.includes("cf-host-status"));

        if (
          looksLikeCloudflareHtml ||
          response.status === 524 ||
          response.status === 504
        ) {
          throw new Error(
            "The server took too long to generate this survey (timeout). Please try again. If it keeps happening, try a different topic or wait a minute.",
          );
        }

        let apiError = "";
        let retryAfterSecondsFromBody = null;
        let debug = null;

        try {
          const parsed = JSON.parse(text);
          apiError = typeof parsed?.error === "string" ? parsed.error : "";
          retryAfterSecondsFromBody = parsed?.retryAfterSeconds;
          debug = parsed?.debug;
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

        if (apiError) {
          // Keep the user-facing message short, but still include a tiny hint if we have debug.
          const hint = summarizeArticleBodyDebug(debug);
          console.error("Generate-from-trends debug", debug);
          throw new Error(`${apiError}${hint}`);
        }

        throw new Error(
          `When fetching /api/surveys/generate-from-trends, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onError: (error) => {
      console.error(error);
      const message =
        error && typeof error.message === "string" && error.message.trim()
          ? error.message
          : "Could not generate a survey right now";
      Alert.alert("Error", message);
    },
  });
}

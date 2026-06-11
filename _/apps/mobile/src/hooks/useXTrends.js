import { useQuery } from "@tanstack/react-query";
import { Alert } from "react-native";
import { fetchWithSession } from "@/utils/session";

export function useXTrends(enabled) {
  return useQuery({
    queryKey: ["googleTrends", "trendingNow", "us"],
    enabled: Boolean(enabled),
    staleTime: 0,
    refetchOnMount: true,
    queryFn: async () => {
      const response = await fetchWithSession(
        "/api/surveys/google-trending-now?debug=1",
        {
          method: "GET",
        },
      );

      if (!response.ok) {
        const text = await response.text();

        let apiError = "";
        try {
          const parsed = JSON.parse(text);
          apiError = typeof parsed?.error === "string" ? parsed.error : "";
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

        throw new Error(
          `When fetching /api/surveys/google-trending-now, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onError: (error) => {
      console.error(error);
      const message =
        error && typeof error.message === "string" && error.message.trim()
          ? error.message
          : "Could not load Google Trends";
      Alert.alert("Error", message);
    },
  });
}

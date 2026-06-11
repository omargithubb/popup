import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function useSurveyPresence(id) {
  const presenceQuery = useQuery({
    queryKey: ["survey-presence", id],
    enabled: !!id,
    queryFn: async () => {
      const response = await fetchWithSession(`/api/surveys/${id}/presence`);
      if (!response.ok) {
        throw new Error("Failed to fetch presence");
      }
      return response.json();
    },
    refetchInterval: 5000,
  });

  useEffect(() => {
    let timer = null;

    const ping = async () => {
      try {
        await fetchWithSession(`/api/surveys/${id}/presence`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ page: "results" }),
        });
      } catch (e) {
        console.error(e);
      }
    };

    if (id) {
      ping();
      timer = setInterval(ping, 10000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [id]);

  return presenceQuery;
}

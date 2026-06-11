import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUpdateSurveyStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, action }) => {
      const response = await fetch(`/api/admin/surveys/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/admin/surveys/${id}, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: () => {
      // Refresh both pending queue and admin list.
      queryClient.invalidateQueries({ queryKey: ["admin-pending-surveys"] });
      queryClient.invalidateQueries({ queryKey: ["admin-surveys"] });
    },
  });
}

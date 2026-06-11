import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export function useCreateSurvey(onSuccess) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const response = await fetch("/api/surveys/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to create survey");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["surveys"] });
      queryClient.invalidateQueries({ queryKey: ["admin-surveys"] }); 

      Alert.alert(
        "Success",
        "Survey created! It will only show for users who match your targeting.",
      );
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to create survey");
      console.error(error);
    },
  });
}

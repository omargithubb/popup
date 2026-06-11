import { useState, useEffect, useRef } from "react";
import { Alert } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function useSessionLocation(isEnabled) {
  const queryClient = useQueryClient();
  const locationDirtyRef = useRef(false);
  const [locationDraft, setLocationDraft] = useState("");

  const { data: demographics, isLoading: demographicsLoading } = useQuery({
    queryKey: ["demographics"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/demographics");
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/demographics, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
    enabled: isEnabled,
  });

  useEffect(() => {
    if (!demographics) return;
    if (locationDirtyRef.current) return;
    const loc =
      typeof demographics?.location === "string" ? demographics.location : "";
    setLocationDraft(loc);
  }, [demographics]);

  const saveLocationMutation = useMutation({
    mutationFn: async ({ location }) => {
      // IMPORTANT: demographics endpoint overwrites fields; preserve existing values.
      const payload = {
        ageRange: demographics?.ageRange || "",
        gender: demographics?.gender || "",
        location: location || "",
        city: demographics?.city || "",
        state: demographics?.state || "",
        country: demographics?.country || "",
        occupation: demographics?.occupation || "",
        interests: demographics?.interests || "",
        politicalAffiliation: demographics?.politicalAffiliation || "",
        preferredTopics: demographics?.preferredTopics || "",
      };

      const response = await fetchWithSession("/api/demographics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/demographics, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demographics"] });
      Alert.alert("Saved", "Location updated for this session.");
    },
    onError: (error) => {
      console.error(error);
      Alert.alert("Error", "Could not save location.");
    },
  });

  const handleLocationChange = (value) => {
    locationDirtyRef.current = true;
    setLocationDraft(value);
  };

  const setLocationToAustin = () => {
    locationDirtyRef.current = true;
    setLocationDraft("Austin, TX, United States");
  };

  const setLocationToNewYork = () => {
    locationDirtyRef.current = true;
    setLocationDraft("New York, NY, United States");
  };

  const saveLocation = () => {
    saveLocationMutation.mutate({
      location: typeof locationDraft === "string" ? locationDraft.trim() : "",
    });
  };

  return {
    locationDraft,
    demographicsLoading,
    handleLocationChange,
    setLocationToAustin,
    setLocationToNewYork,
    saveLocation,
    isSaving: saveLocationMutation.isPending,
  };
}

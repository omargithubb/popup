import { useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export function useAdminGenerationGeo(isEnabled) {
  const queryClient = useQueryClient();
  const locationDirtyRef = useRef(false);
  const [locationDraft, setLocationDraft] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-generation-geo"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/admin/generation-geo");
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/admin/generation-geo, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
    enabled: isEnabled,
  });

  const geo = data?.geo || null;

  useEffect(() => {
    if (!geo) return;
    if (locationDirtyRef.current) return;
    const loc = typeof geo?.location === "string" ? geo.location : "";
    setLocationDraft(loc);
  }, [geo]);

  const saveMutation = useMutation({
    mutationFn: async ({ location }) => {
      const response = await fetchWithSession("/api/admin/generation-geo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When posting /api/admin/generation-geo, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-generation-geo"] });
      Alert.alert("Saved", "Generation location updated.");
    },
    onError: (error) => {
      console.error(error);
      Alert.alert("Error", "Could not save generation location.");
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
    saveMutation.mutate({
      location: typeof locationDraft === "string" ? locationDraft.trim() : "",
    });
  };

  return {
    locationDraft,
    isLoading,
    handleLocationChange,
    setLocationToAustin,
    setLocationToNewYork,
    saveLocation,
    isSaving: saveMutation.isPending,
  };
}

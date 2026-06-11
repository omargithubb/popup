import { useState, useCallback, useMemo } from "react";
import { Alert } from "react-native";
import { TOPIC_CATEGORIES } from "@/utils/adminConstants";

export function useAiGeneration({
  generateSurveyFromTrendsMutation,
  setGeneratedPreviewData,
  setShowGeneratedPreview,
  geoTarget,
}) {
  const [selectedAiTopic, setSelectedAiTopic] = useState("auto");

  const selectedAiTopicLabel = useMemo(() => {
    const match = TOPIC_CATEGORIES.find((t) => t.value === selectedAiTopic);
    return match ? match.label : "Auto";
  }, [selectedAiTopic]);

  const generateTrendsLabel = useMemo(() => {
    if (selectedAiTopic === "auto") {
      return "Generate full survey from trends";
    }
    return `Generate survey (${selectedAiTopicLabel})`;
  }, [selectedAiTopic, selectedAiTopicLabel]);

  const runGenerateFullSurvey = useCallback(async () => {
    const topic = selectedAiTopic === "auto" ? undefined : selectedAiTopic;

    const res = await generateSurveyFromTrendsMutation.mutateAsync({
      numOptions: 4,
      topic,
      geoTarget,
    });

    if (!res?.survey) {
      Alert.alert("Error", "AI did not return a survey. Try again.");
      return;
    }

    setGeneratedPreviewData(res);
    setShowGeneratedPreview(true);
  }, [
    generateSurveyFromTrendsMutation,
    selectedAiTopic,
    geoTarget,
    setGeneratedPreviewData,
    setShowGeneratedPreview,
  ]);

  return {
    selectedAiTopic,
    setSelectedAiTopic,
    generateTrendsLabel,
    runGenerateFullSurvey,
  };
}

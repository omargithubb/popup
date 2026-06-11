import React from "react";
import { SurveyResultsList } from "./SurveyResultsList";

export function ResultsTab({
  surveys,
  isLoading,
  onSurveyPress,
  colors,
  insets,
}) {
  return (
    <SurveyResultsList
      surveys={surveys}
      isLoading={isLoading}
      onSurveyPress={onSurveyPress}
      colors={colors}
      insets={insets}
    />
  );
}

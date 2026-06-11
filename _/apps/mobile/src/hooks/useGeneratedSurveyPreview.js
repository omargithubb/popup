import { useState, useCallback } from "react";
import { Alert } from "react-native";
import {
  normalizeStringArray,
  normalizeInterestFilters,
} from "@/utils/targetingNormalization";
import {
  SUPPORTED_AGE_RANGES,
  SUPPORTED_POLITICAL,
  SUPPORTED_STATES,
  SUPPORTED_REGIONS,
} from "@/utils/adminConstants";

export function useGeneratedSurveyPreview({
  setTitle,
  setDescription,
  setAllQuestions,
  setTargetAgeRanges,
  setTargetPolitical,
  setTargetInterests,
  setTargetRegions,
  setTargetOccupation,
  setSourceLinksForCreate,
}) {
  const [showGeneratedPreview, setShowGeneratedPreview] = useState(false);
  const [generatedPreviewData, setGeneratedPreviewData] = useState(null);

  const applyGeneratedSurveyToForm = useCallback(() => {
    const survey = generatedPreviewData?.survey;
    if (!survey) {
      setShowGeneratedPreview(false);
      return;
    }

    const nextTitle = typeof survey?.title === "string" ? survey.title : "";
    const nextDescription =
      typeof survey?.description === "string" ? survey.description : "";
    const nextQuestions = Array.isArray(survey?.questions)
      ? survey.questions
      : [];

    const target = survey?.targetDemographics || {};

    // Normalize to supported pickers so we don't accidentally target nobody.
    const nextAgeRanges = normalizeStringArray(
      target?.ageRanges,
      SUPPORTED_AGE_RANGES,
    );
    const nextPolitical = normalizeStringArray(
      target?.political,
      SUPPORTED_POLITICAL,
    );
    const nextInterests = normalizeInterestFilters(target?.interests);

    // Regions can be either Census regions or 2-letter states.
    // The backend supports both; the UI picker supports states.
    const rawRegions = Array.isArray(target?.regions) ? target.regions : [];
    const nextRegionsFromStates = normalizeStringArray(
      rawRegions,
      SUPPORTED_STATES,
      {
        upper: true,
      },
    );
    const nextRegionsFromCensus = normalizeStringArray(
      rawRegions,
      SUPPORTED_REGIONS,
    );

    const nextRegionFilters = [
      ...nextRegionsFromStates,
      ...nextRegionsFromCensus,
    ];

    const nextOccupation =
      typeof target?.occupation === "string" ? target.occupation : "";

    setTitle(nextTitle);
    setDescription(nextDescription);
    setAllQuestions(nextQuestions);

    setTargetAgeRanges(nextAgeRanges);
    setTargetPolitical(nextPolitical);
    setTargetInterests(nextInterests);
    setTargetRegions(nextRegionFilters);
    setTargetOccupation(nextOccupation);

    // Capture sources so they get saved with the survey.
    const sources = Array.isArray(generatedPreviewData?.sources)
      ? generatedPreviewData.sources
      : [];
    setSourceLinksForCreate(sources);

    setShowGeneratedPreview(false);
    Alert.alert("Ready", "Draft loaded — review and post when you're ready.");
  }, [
    generatedPreviewData,
    setTitle,
    setDescription,
    setAllQuestions,
    setTargetAgeRanges,
    setTargetPolitical,
    setTargetInterests,
    setTargetRegions,
    setTargetOccupation,
    setSourceLinksForCreate,
  ]);

  return {
    showGeneratedPreview,
    setShowGeneratedPreview,
    generatedPreviewData,
    setGeneratedPreviewData,
    applyGeneratedSurveyToForm,
  };
}

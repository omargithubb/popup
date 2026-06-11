import {
  validateSurveyForm,
  buildSurveyPayload,
} from "@/utils/surveyValidation";

export function useSurveyCreation({
  title,
  description,
  questions,
  expiresInHours,
  targetAgeRanges,
  targetPolitical,
  targetInterests,
  targetRegions,
  targetOccupation,
  geoTarget,
  createMutation,
  resetForm,
  sourceLinksForCreate,
  setSourceLinksForCreate,
  setGeneratedPreviewData,
}) {
  const handleCreateSurvey = () => {
    if (!validateSurveyForm(title, description, questions)) {
      return;
    }

    const targetDemographics = {
      ageRanges: targetAgeRanges.length > 0 ? targetAgeRanges : null,
      political: targetPolitical.length > 0 ? targetPolitical : null,
      interests: targetInterests.length > 0 ? targetInterests : null,
      regions: targetRegions.length > 0 ? targetRegions : null,
      occupation: targetOccupation.trim() ? targetOccupation.trim() : null,
    };

    const payload = buildSurveyPayload(
      title,
      description,
      questions,
      expiresInHours,
      targetDemographics,
    );

    // If this came from the trends generator, attach source links so the backend can
    // create the "Are you aware?" gate and show sources when users answer "No".
    const safeSources = Array.isArray(sourceLinksForCreate)
      ? sourceLinksForCreate
      : null;
    if (safeSources && safeSources.length > 0) {
      payload.sourceLinks = safeSources;
    }

    // Optional: geo-target this survey for the Local tab.
    if (geoTarget && typeof geoTarget === "object") {
      payload.geoTarget = geoTarget;
    }

    createMutation.mutate(payload);
  };

  const onCreateSuccess = () => {
    resetForm();
    setSourceLinksForCreate(null);
    setGeneratedPreviewData(null);
  };

  return {
    handleCreateSurvey,
    onCreateSuccess,
  };
}

import React, { useState } from "react";
import { Alert } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "@/hooks/useTheme";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import { useAdminSurveys } from "@/hooks/useAdminSurveys";
import { usePendingSurveys } from "@/hooks/usePendingSurveys";
import { useCreateSurvey } from "@/hooks/useCreateSurvey";
import { useGenerateSurveyFromTrends } from "@/hooks/useGenerateSurveyFromTrends";
import { useGenerateSurveyFromXTrend } from "@/hooks/useGenerateSurveyFromXTrend";
import { useCurrentEvents } from "@/hooks/useCurrentEvents"; 
import { useGenerateSurveyFromEvent } from "@/hooks/useGenerateSurveyFromEvent"; 
import { useXTrends } from "@/hooks/useXTrends";
import { useSurveyForm } from "@/hooks/useSurveyForm";
import { useAuth } from "@/utils/auth/useAuth";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAdminGenerationGeo } from "@/hooks/useAdminGenerationGeo";
import { useGeneratedSurveyPreview } from "@/hooks/useGeneratedSurveyPreview";
import { useAiGeneration } from "@/hooks/useAiGeneration";
import { useSurveyCreation } from "@/hooks/useSurveyCreation";
import { AdminHeader } from "@/components/AdminScreen/AdminHeader";
import { NotAuthorizedView } from "@/components/AdminScreen/NotAuthorizedView";
import { CreateTab } from "@/components/AdminScreen/CreateTab";
import { PendingTab } from "@/components/AdminScreen/PendingTab";
import { ResultsTab } from "@/components/AdminScreen/ResultsTab";

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();

  const { isReady: authReady, auth, signIn, signOut } = useAuth();
  // const { needsSignIn, signedInEmail, isAdmin, showNotAuthorized } =
  //   useAdminAuth(auth, authReady);
  const { needsSignIn: _needsSignIn, signedInEmail, isAdmin: _isAdmin, showNotAuthorized: _showNotAuthorized } =
    useAdminAuth(auth, authReady);

  // TEMP: bypass auth for testing because we do not want to implement the backend part for this
  // NEED to change so admin is not always true
  const isAdmin = true;
  const needsSignIn = false;
  const showNotAuthorized = false;

  const [adminTab, setAdminTab] = useState("create");
  const [showTargeting, setShowTargeting] = useState(false);
  const [sourceLinksForCreate, setSourceLinksForCreate] = useState(null);
  const [useLocalTargeting, setUseLocalTargeting] = useState(false);

  const [showXTrendPicker, setShowXTrendPicker] = useState(false);
  const [lastXTrend, setLastXTrend] = useState(null);

  const [showEventPicker, setShowEventPicker] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);

  const {
    title,
    setTitle,
    description,
    setDescription,
    questions,
    setAllQuestions,
    appendQuestions,
    expiresInHours,
    setExpiresInHours,
    targetAgeRanges,
    setTargetAgeRanges,
    targetPolitical,
    setTargetPolitical,
    targetInterests,
    setTargetInterests,
    targetRegions,
    setTargetRegions,
    targetOccupation,
    setTargetOccupation,
    selectedTargetCount,
    addQuestion,
    removeQuestion,
    updateQuestionText,
    addOption,
    removeOption,
    updateOption,
    resetForm,
  } = useSurveyForm();
  
const { data: adminSurveys = [], isLoading: adminSurveysLoading } =
  useAdminSurveys(isAdmin && (adminTab === "pending" || adminTab === "results"));

  const { data: pendingSurveys = [], isLoading: pendingSurveysLoading } =
    usePendingSurveys(isAdmin && adminTab === "pending");

  const {
    locationDraft,
    isLoading: generationGeoLoading,
    handleLocationChange,
    setLocationToAustin,
    setLocationToNewYork,
    saveLocation,
    isSaving: isSavingLocation,
  } = useAdminGenerationGeo(isAdmin && adminTab === "create");

  const geoTargetForCreate =
    useLocalTargeting &&
    typeof locationDraft === "string" &&
    locationDraft.trim()
      ? { location: locationDraft.trim() }
      : null;

  const {
    showGeneratedPreview,
    setShowGeneratedPreview,
    generatedPreviewData,
    setGeneratedPreviewData,
    applyGeneratedSurveyToForm,
  } = useGeneratedSurveyPreview({
    setTitle,
    setDescription,
    setAllQuestions,
    setTargetAgeRanges,
    setTargetPolitical,
    setTargetInterests,
    setTargetRegions,
    setTargetOccupation,
    setSourceLinksForCreate,
  });

  const generateSurveyFromTrendsMutation = useGenerateSurveyFromTrends();
  const generateSurveyFromXTrendMutation = useGenerateSurveyFromXTrend();
  const generateSurveyFromEventMutation = useGenerateSurveyFromEvent(); 

  const xTrendsQuery = useXTrends(
    isAdmin && adminTab === "create" && showXTrendPicker,
  );
  const xTrendsForPicker = Array.isArray(xTrendsQuery.data?.trends)
    ? xTrendsQuery.data.trends
    : [];
  const xTrendsSourceUrl =
    typeof xTrendsQuery.data?.sourceUrl === "string"
      ? xTrendsQuery.data.sourceUrl
      : "";
  const xTrendsUsedFallback = Boolean(xTrendsQuery.data?.usedFallback);
  const xTrendsWarning =
    typeof xTrendsQuery.data?.warning === "string"
      ? xTrendsQuery.data.warning
      : "";
  const xTrendsDebug = xTrendsQuery.data?.debug || null;
  const xTrendsLoading = xTrendsQuery.isLoading || xTrendsQuery.isFetching;

  const currentEventsQuery = useCurrentEvents(
    isAdmin && adminTab === "create" && showEventPicker,
  );
  const currentEventsForPicker = Array.isArray(currentEventsQuery.data?.events)
    ? currentEventsQuery.data.events
    : [];
  const currentEventsLoading =
    currentEventsQuery.isLoading || currentEventsQuery.isFetching;

  const {
    selectedAiTopic,
    setSelectedAiTopic,
    generateTrendsLabel,
    runGenerateFullSurvey,
  } = useAiGeneration({
    generateSurveyFromTrendsMutation,
    setGeneratedPreviewData,
    setShowGeneratedPreview,
    geoTarget: geoTargetForCreate,
  });

  const handleSelectXTrend = async (trend) => {
    try {
      setShowXTrendPicker(false);
      setLastXTrend(trend);
      const res = await generateSurveyFromXTrendMutation.mutateAsync({
        trend,
        numOptions: 4,
      });
      if (!res?.survey) {
        Alert.alert("Error", "AI did not return a survey. Try again.");
        return;
      }
      setGeneratedPreviewData(res);
      setShowGeneratedPreview(true);
    } catch (e) {
    }
  };

  const handleSelectEvent = async (event) => {
    try {
      setShowEventPicker(false);
      setLastEvent(event);
      const res = await generateSurveyFromEventMutation.mutateAsync({
        event,
        numOptions: 4,
      });
      if (!res?.survey) {
        Alert.alert("Error", "AI did not return a survey. Try again.");
        return;
      }
      setGeneratedPreviewData(res);
      setShowGeneratedPreview(true);
    } catch (e) {
    }
  };

  const handleRegenerateFromPreview = async () => {
    const mode =
      typeof generatedPreviewData?.debug?.mode === "string"
        ? generatedPreviewData.debug.mode
        : "";

    if (mode === "x_trend" && lastXTrend) {
      await handleSelectXTrend(lastXTrend);
      return;
    }

    if (mode === "current_event" && lastEvent) {
      await handleSelectEvent(lastEvent);
      return;
    }

    await runGenerateFullSurvey();
  };

  const createMutation = useCreateSurvey(() => {
    resetForm();
    setSourceLinksForCreate(null);
    setGeneratedPreviewData(null);
  });

  const { handleCreateSurvey } = useSurveyCreation({
    title,
    description,
    questions,
    expiresInHours,
    targetAgeRanges,
    targetPolitical,
    targetInterests,
    targetRegions,
    targetOccupation,
    geoTarget: geoTargetForCreate,
    createMutation,
    resetForm,
    sourceLinksForCreate,
    setSourceLinksForCreate,
    setGeneratedPreviewData,
  });

  const showCreate = adminTab === "create";
  const showPending = adminTab === "pending";

  return (
    <KeyboardAvoidingAnimatedView
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      {showNotAuthorized ? (
        <NotAuthorizedView
          signedInEmail={signedInEmail}
          onGoHome={() => router.replace("/(tabs)/home")}
          onSignOut={signOut}
          colors={colors}
          insets={insets}
        />
      ) : (
        <>
          <AdminHeader
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            colors={colors}
            insets={insets}
          />

          {showCreate ? (
            <CreateTab
              authReady={authReady}
              needsSignIn={needsSignIn}
              onSignIn={signIn}
              isAdmin={isAdmin}
              title={title}
              setTitle={setTitle}
              description={description}
              setDescription={setDescription}
              expiresInHours={expiresInHours}
              setExpiresInHours={setExpiresInHours}
              selectedTargetCount={selectedTargetCount}
              onTargetingPress={() => setShowTargeting(true)}
              locationDraft={locationDraft}
              onLocationChange={handleLocationChange}
              onSaveLocation={saveLocation}
              onSetAustin={setLocationToAustin}
              onSetNewYork={setLocationToNewYork}
              isSavingLocation={isSavingLocation}
              demographicsLoading={generationGeoLoading}
              useLocalTargeting={useLocalTargeting}
              onToggleLocalTargeting={() =>
                setUseLocalTargeting((prev) => !prev)
              }
              selectedAiTopic={selectedAiTopic}
              onSelectAiTopic={setSelectedAiTopic}
              generateTrendsLabel={generateTrendsLabel}
              onGenerateFullSurvey={runGenerateFullSurvey}
              isGeneratingSurvey={generateSurveyFromTrendsMutation.isPending}
              onOpenXTrendPicker={() => setShowXTrendPicker(true)}
              isGeneratingFromXTrend={
                generateSurveyFromXTrendMutation.isPending
              }
              showXTrendPicker={showXTrendPicker}
              onCloseXTrendPicker={() => setShowXTrendPicker(false)}
              xTrends={xTrendsForPicker}
              isXTrendsLoading={xTrendsLoading}
              onRefreshXTrends={() => xTrendsQuery.refetch()}
              onSelectXTrend={handleSelectXTrend}
              xTrendsSourceUrl={xTrendsSourceUrl}
              xTrendsUsedFallback={xTrendsUsedFallback}
              xTrendsWarning={xTrendsWarning}
              xTrendsDebug={xTrendsDebug}
              questions={questions}
              updateQuestionText={updateQuestionText}
              removeQuestion={removeQuestion}
              updateOption={updateOption}
              removeOption={removeOption}
              addOption={addOption}
              addQuestion={addQuestion}
              onCreateSurvey={handleCreateSurvey}
              isCreatingSurvey={createMutation.isPending}
              showTargeting={showTargeting}
              onCloseTargeting={() => setShowTargeting(false)}
              targetAgeRanges={targetAgeRanges}
              setTargetAgeRanges={setTargetAgeRanges}
              targetPolitical={targetPolitical}
              setTargetPolitical={setTargetPolitical}
              targetInterests={targetInterests}
              setTargetInterests={setTargetInterests}
              targetRegions={targetRegions}
              setTargetRegions={setTargetRegions}
              targetOccupation={targetOccupation}
              setTargetOccupation={setTargetOccupation}
              showGeneratedPreview={showGeneratedPreview}
              onCloseGeneratedPreview={() => setShowGeneratedPreview(false)}
              onUseGeneratedSurvey={applyGeneratedSurveyToForm}
              onRegenerateSurvey={handleRegenerateFromPreview}
              generatedPreviewData={generatedPreviewData}
              colors={colors}
              insets={insets}
              onOpenEventPicker={() => setShowEventPicker(true)}
              isGeneratingFromEvent={generateSurveyFromEventMutation.isPending}
              showEventPicker={showEventPicker}
              onCloseEventPicker={() => setShowEventPicker(false)}
              currentEvents={currentEventsForPicker}
              isCurrentEventsLoading={currentEventsLoading}
              onRefreshCurrentEvents={() => currentEventsQuery.refetch()}
              onSelectEvent={handleSelectEvent}
            />
          ) : showPending ? (
            <PendingTab
              surveys={pendingSurveys}
              isLoading={pendingSurveysLoading}
              isAdmin={isAdmin}
              colors={colors}
              insets={insets}
            />
          ) : (
            <ResultsTab
              surveys={adminSurveys}
              isLoading={adminSurveysLoading}
              onSurveyPress={(id) => router.push(`/results/${id}`)}
              colors={colors}
              insets={insets}
            />
          )}
        </>
      )}
    </KeyboardAvoidingAnimatedView>
  );
}
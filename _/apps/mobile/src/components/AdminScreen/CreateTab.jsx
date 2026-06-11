import React from "react";
import { ScrollView, View, Text, TouchableOpacity } from "react-native";
import { SignInPrompt } from "./SignInPrompt";
import { SurveyFormFields } from "./SurveyFormFields";
import { SessionLocationControl } from "./SessionLocationControl";
import { TopicSelector } from "./TopicSelector";
import { GenerateSurveyFromTrendsButton } from "./GenerateSurveyFromTrendsButton";
import { GenerateSurveyFromXTrendButton } from "./GenerateSurveyFromXTrendButton";
import { GenerateSurveyFromEventButton } from "./GenerateSurveyFromEventButton"; 
import { XTrendPickerModal } from "./XTrendPickerModal";
import { CurrentEventPickerModal } from "./CurrentEventPickerModal"; 
import { QuestionsList } from "./QuestionsList";
import { CreateSurveyButton } from "./CreateSurveyButton";
import { TargetingModal } from "./TargetingModal";
import { GeneratedSurveyPreviewModal } from "./GeneratedSurveyPreviewModal";
import { TOPIC_CATEGORIES } from "@/utils/adminConstants";

export function CreateTab({
  authReady,
  needsSignIn,
  onSignIn,
  isAdmin,
  title,
  setTitle,
  description,
  setDescription,
  expiresInHours,
  setExpiresInHours,
  selectedTargetCount,
  onTargetingPress,
  locationDraft,
  onLocationChange,
  onSaveLocation,
  onSetAustin,
  onSetNewYork,
  isSavingLocation,
  demographicsLoading,
  useLocalTargeting,
  onToggleLocalTargeting,
  selectedAiTopic,
  onSelectAiTopic,
  generateTrendsLabel,
  onGenerateFullSurvey,
  isGeneratingSurvey,
  onOpenXTrendPicker,
  isGeneratingFromXTrend,
  showXTrendPicker,
  onCloseXTrendPicker,
  xTrends,
  isXTrendsLoading,
  onRefreshXTrends,
  onSelectXTrend,
  xTrendsSourceUrl,
  xTrendsUsedFallback,
  xTrendsWarning,
  xTrendsDebug,
  questions,
  updateQuestionText,
  removeQuestion,
  updateOption,
  removeOption,
  addOption,
  addQuestion,
  onCreateSurvey,
  isCreatingSurvey,
  showTargeting,
  onCloseTargeting,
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
  showGeneratedPreview,
  onCloseGeneratedPreview,
  onUseGeneratedSurvey,
  onRegenerateSurvey,
  generatedPreviewData,
  colors,
  insets,
  onOpenEventPicker,
  isGeneratingFromEvent,
  showEventPicker,
  onCloseEventPicker,
  currentEvents,
  isCurrentEventsLoading,
  onRefreshCurrentEvents,
  onSelectEvent,
}) {
  const hasLocation = typeof locationDraft === "string" && locationDraft.trim();

  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {authReady && needsSignIn ? (
          <SignInPrompt onSignIn={onSignIn} colors={colors} />
        ) : null}

        <SurveyFormFields
          title={title}
          setTitle={setTitle}
          description={description}
          setDescription={setDescription}
          expiresInHours={expiresInHours}
          setExpiresInHours={setExpiresInHours}
          selectedTargetCount={selectedTargetCount}
          onTargetingPress={onTargetingPress}
          colors={colors}
        />

        {isAdmin ? (
          <>
            <SessionLocationControl
              locationDraft={locationDraft}
              onLocationChange={onLocationChange}
              onSave={onSaveLocation}
              onSetAustin={onSetAustin}
              onSetNewYork={onSetNewYork}
              isSaving={isSavingLocation}
              isLoading={demographicsLoading}
              colors={colors}
            />

            <View
              style={{
                marginBottom: 18,
                backgroundColor: colors.cardBackground,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                padding: 16,
              }}
            >
              <Text
                style={{ fontSize: 14, fontWeight: "800", color: colors.text }}
              >
                Post as a local survey
              </Text>
              <View style={{ height: 6 }} />
              <Text
                style={{ fontSize: 12, color: colors.textMuted, lineHeight: 16 }}
              >
                When enabled, this survey will only show up in the Local tab for
                users in the same area.
              </Text>
              <View style={{ height: 12 }} />
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onToggleLocalTargeting}
                disabled={!hasLocation}
                style={{
                  backgroundColor: useLocalTargeting
                    ? colors.accent
                    : colors.border,
                  borderRadius: 12,
                  paddingVertical: 12,
                  alignItems: "center",
                  opacity: hasLocation ? 1 : 0.6,
                }}
              >
                <Text
                  style={{
                    color: useLocalTargeting ? "white" : colors.text,
                    fontSize: 14,
                    fontWeight: "900",
                  }}
                >
                  {useLocalTargeting
                    ? "Local targeting: ON"
                    : "Local targeting: OFF"}
                </Text>
              </TouchableOpacity>
              {!hasLocation ? (
                <>
                  <View style={{ height: 8 }} />
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>
                    Set your generation location above to enable this.
                  </Text>
                </>
              ) : null}
            </View>
          </>
        ) : null}

        <TopicSelector
          categories={TOPIC_CATEGORIES}
          selectedTopic={selectedAiTopic}
          onSelectTopic={onSelectAiTopic}
          colors={colors}
        />

        <GenerateSurveyFromTrendsButton
          onPress={onGenerateFullSurvey}
          isLoading={isGeneratingSurvey}
          colors={colors}
          label={generateTrendsLabel}
        />

        <GenerateSurveyFromXTrendButton
          onPress={onOpenXTrendPicker}
          isLoading={isGeneratingFromXTrend}
          colors={colors}
        />

        <GenerateSurveyFromEventButton
          onPress={onOpenEventPicker}
          isLoading={isGeneratingFromEvent}
          colors={colors}
        />

        <QuestionsList
          questions={questions}
          updateQuestionText={updateQuestionText}
          removeQuestion={removeQuestion}
          updateOption={updateOption}
          removeOption={removeOption}
          addOption={addOption}
          addQuestion={addQuestion}
          colors={colors}
        />
      </ScrollView>

      <CreateSurveyButton
        onPress={onCreateSurvey}
        isLoading={isCreatingSurvey}
        colors={colors}
        insets={insets}
      />

      <TargetingModal
        visible={showTargeting}
        onClose={onCloseTargeting}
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
        colors={colors}
        insets={insets}
      />

      <XTrendPickerModal
        visible={showXTrendPicker}
        onClose={onCloseXTrendPicker}
        trends={xTrends}
        isLoading={isXTrendsLoading}
        onSelectTrend={onSelectXTrend}
        onRefresh={onRefreshXTrends}
        colors={colors}
        insets={insets}
        sourceUrl={xTrendsSourceUrl}
        usedFallback={xTrendsUsedFallback}
        warning={xTrendsWarning}
        debug={xTrendsDebug}
      />

      <CurrentEventPickerModal
        visible={showEventPicker}
        onClose={onCloseEventPicker}
        events={currentEvents}
        isLoading={isCurrentEventsLoading}
        onSelectEvent={onSelectEvent}
        onRefresh={onRefreshCurrentEvents}
        colors={colors}
        insets={insets}
      />

      <GeneratedSurveyPreviewModal
        visible={showGeneratedPreview}
        onClose={onCloseGeneratedPreview}
        onUse={onUseGeneratedSurvey}
        onRegenerate={onRegenerateSurvey}
        generated={generatedPreviewData}
        sources={generatedPreviewData?.sources}
        colors={colors}
        insets={insets}
      />
    </>
  );
}
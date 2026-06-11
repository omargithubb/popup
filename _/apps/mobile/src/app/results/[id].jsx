import React, { useMemo } from "react";
import { View, Text, ScrollView } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/hooks/useTheme";
import { pickPalette } from "@/utils/chartHelpers";
import { useSurveyResults } from "@/hooks/useSurveyResults";
import { useSurveyPresence } from "@/hooks/useSurveyPresence";
import { SigmaBadge } from "@/components/SurveyResults/SigmaBadge";
import { ParticipantDemographics } from "@/components/SurveyResults/ParticipantDemographics";
import { DemographicBreakdown } from "@/components/SurveyResults/DemographicBreakdown";
import { ResultsHeader } from "@/components/SurveyResults/ResultsHeader";

export default function SurveyResultsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors, colorScheme } = useTheme();

  const palette = useMemo(() => pickPalette(colors.accent), [colors.accent]);

  const { data: results, isLoading } = useSurveyResults(id);
  const { data: presence } = useSurveyPresence(id);

  const createdAtText = results?.survey?.createdAt
    ? new Date(results.survey.createdAt).toLocaleString()
    : "—";

  const lastVoteAtText = results?.survey?.lastVoteAt
    ? new Date(results.survey.lastVoteAt).toLocaleString()
    : "—";

  const resultViewCountText = Number.isFinite(results?.survey?.resultViewCount)
    ? String(results.survey.resultViewCount)
    : "0";

  const takingNowCount =
    presence?.currentViewers?.survey ?? results?.survey?.currentSurveyViewers;
  const takingNowText = Number.isFinite(takingNowCount)
    ? String(takingNowCount)
    : "0";

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: colors.text }}>Loading results...</Text>
      </View>
    );
  }

  if (!results) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: colors.text }}>Results not found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      <ResultsHeader
        insets={insets}
        router={router}
        survey={results.survey}
        createdAtText={createdAtText}
        lastVoteAtText={lastVoteAtText}
        resultViewCountText={resultViewCountText}
        takingNowText={takingNowText}
        colors={colors}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 24,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingHorizontal: 20, marginBottom: 18 }}>
          <SigmaBadge significance={results?.significance} colors={colors} />
        </View>

        {results.questions.map((question) => (
          <DemographicBreakdown
            key={question.id}
            question={question}
            palette={palette}
            colors={colors}
          />
        ))}

        <View style={{ paddingHorizontal: 20, marginTop: 8 }}>
          <ParticipantDemographics results={results} colors={colors} />
        </View>
      </ScrollView>
    </View>
  );
}

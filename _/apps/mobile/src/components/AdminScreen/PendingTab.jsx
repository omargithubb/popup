import React from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { PendingSurveySwiper } from "./PendingSurveySwiper";
import { PoliticalQuestionBankSection } from "./PoliticalQuestionBankSection";

export function PendingTab({ surveys, isLoading, isAdmin, colors, insets }) {
  const { height: screenHeight } = useWindowDimensions();

  const swipeHeight = Math.max(
    460,
    Math.min(640, Math.floor(screenHeight * 0.72)),
  );

  return (
  <ScrollView
    style={{ flex: 1 }}
    contentContainerStyle={{ paddingBottom: (insets?.bottom ?? 0) + 24 }}
    showsVerticalScrollIndicator={false}
  >
    <PendingSurveySwiper
      surveys={surveys}
      isLoading={isLoading}
      colors={colors}
      insets={insets}
    />

    {isAdmin ? (
      <View style={{ marginTop: 24 }}>
        <PoliticalQuestionBankSection enabled={true} colors={colors} />
      </View>
    ) : null}
  </ScrollView>
  );
}

import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";

export function ResultsHeader({
  insets,
  router,
  survey,
  createdAtText,
  lastVoteAtText,
  resultViewCountText,
  takingNowText,
  colors,
}) {
  return (
    <View
      style={{
        paddingTop: insets.top + 20,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <TouchableOpacity
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: colors.border,
            justifyContent: "center",
            alignItems: "center",
            marginRight: 12,
          }}
          activeOpacity={0.7}
          onPress={() => router.back()}
        >
          <ArrowLeft size={18} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "800",
              color: colors.text,
            }}
          >
            Results
          </Text>
        </View>
      </View>
      <Text
        style={{
          fontSize: 15,
          color: colors.textSecondary,
        }}
      >
        {survey.title}
      </Text>

      <View style={{ marginTop: 10, gap: 6 }}>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          Created: {createdAtText}
        </Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          Last vote: {lastVoteAtText}
        </Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          Results viewed by: {resultViewCountText}
        </Text>
        <Text style={{ fontSize: 12, color: colors.textMuted }}>
          People taking it right now: {takingNowText}
        </Text>
      </View>
    </View>
  );
}

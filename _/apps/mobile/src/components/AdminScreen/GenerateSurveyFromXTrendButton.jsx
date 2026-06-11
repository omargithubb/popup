import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { TrendingUp } from "lucide-react-native";

export function GenerateSurveyFromXTrendButton({ onPress, isLoading, colors }) {
  const label = isLoading
    ? "Generating…"
    : "Generate from Google Trending Now (US)";

  return (
    <View style={{ marginBottom: 16 }}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        disabled={isLoading}
        style={{
          backgroundColor: colors.cardBackground,
          borderWidth: 1,
          borderColor: colors.borderInput,
          borderRadius: 12,
          paddingVertical: 14,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TrendingUp size={18} color={colors.accent} />
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: colors.text,
              marginLeft: 10,
            }}
          >
            {label}
          </Text>
        </View>

        {isLoading ? <ActivityIndicator color={colors.accent} /> : null}
      </TouchableOpacity>

      <Text
        style={{
          marginTop: 8,
          fontSize: 12,
          color: colors.textMuted,
          lineHeight: 16,
        }}
      >
        Picks a US trend from Google Trends “Trending now”, then turns the X
        discussion about that topic into a single opinion question.
      </Text>
    </View>
  );
}

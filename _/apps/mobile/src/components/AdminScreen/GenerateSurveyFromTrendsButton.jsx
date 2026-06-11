import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Sparkles } from "lucide-react-native";

export function GenerateSurveyFromTrendsButton({
  onPress,
  isLoading,
  colors,
  label,
}) {
  const buttonLabel = isLoading
    ? "Generating…"
    : typeof label === "string" && label.trim()
      ? label
      : "Generate full survey from trends";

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
          <Sparkles size={18} color={colors.accent} />
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: colors.text,
              marginLeft: 10,
            }}
          >
            {buttonLabel}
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
        Pulls from news + social trends, suggests a target audience, and lets
        you preview before posting.
      </Text>
    </View>
  );
}

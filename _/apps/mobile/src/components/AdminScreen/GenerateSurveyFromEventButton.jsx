import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Newspaper } from "lucide-react-native";

export function GenerateSurveyFromEventButton({ onPress, isLoading, colors }) {
  const label = isLoading ? "Generating…" : "Generate from a current event";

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
          <Newspaper size={18} color={colors.accent} />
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
        Browse live news, sports, politics, tech, and more — pick an event and
        the AI will write a poll around it.
      </Text>
    </View>
  );
}
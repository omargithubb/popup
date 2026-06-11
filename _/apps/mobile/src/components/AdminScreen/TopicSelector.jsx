import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";

export function TopicSelector({
  categories,
  selectedTopic,
  onSelectTopic,
  colors,
}) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text
        style={{
          fontSize: 12,
          fontWeight: "700",
          color: colors.textMuted,
          marginBottom: 8,
        }}
      >
        AI TOPIC (OPTIONAL)
      </Text>

      <ScrollView
        horizontal
        style={{ flexGrow: 0 }}
        showsHorizontalScrollIndicator={false}
      >
        <View style={{ flexDirection: "row" }}>
          {categories.map((t) => {
            const isSelected = t.value === selectedTopic;
            const bg = isSelected ? colors.accent : colors.cardBackground;
            const borderColor = isSelected ? colors.accent : colors.cardBorder;
            const textColor = isSelected ? "white" : colors.text;

            return (
              <TouchableOpacity
                key={t.value}
                activeOpacity={0.85}
                onPress={() => onSelectTopic(t.value)}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor,
                  backgroundColor: bg,
                  marginRight: 10,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "600",
                    color: textColor,
                  }}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <Text
        style={{
          marginTop: 8,
          fontSize: 12,
          color: colors.textMuted,
          lineHeight: 16,
        }}
      >
        Pick a topic to steer what the AI looks for. "Auto" uses what's trending
        overall.
      </Text>
    </View>
  );
}

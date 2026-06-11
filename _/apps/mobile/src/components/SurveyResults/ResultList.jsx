import React from "react";
import { View, Text } from "react-native";

export function ResultList({ data, colors }) {
  const sorted = [...data].sort((a, b) => b.percentage - a.percentage);

  return (
    <View>
      {sorted.map((result, idx) => (
        <View key={idx} style={{ marginBottom: 14 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: colors.text,
                flex: 1,
              }}
              numberOfLines={2}
            >
              {result.answer}
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: colors.accent,
                marginLeft: 12,
              }}
            >
              {result.percentage.toFixed(1)}%
            </Text>
          </View>
          <View
            style={{
              height: 10,
              backgroundColor: colors.borderLight,
              borderRadius: 999,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${result.percentage}%`,
                backgroundColor: colors.accent,
              }}
            />
          </View>
          <Text
            style={{
              fontSize: 12,
              color: colors.textMuted,
              marginTop: 4,
            }}
          >
            {result.count} {result.count === 1 ? "response" : "responses"}
          </Text>
        </View>
      ))}
    </View>
  );
}

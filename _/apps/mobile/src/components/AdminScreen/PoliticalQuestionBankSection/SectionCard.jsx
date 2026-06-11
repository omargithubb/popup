import React from "react";
import { View, Text } from "react-native";

export function SectionCard({ title, subtitle, children, colors }) {
  return (
    <View
      style={{
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        padding: 16,
        marginBottom: 14,
      }}
    >
      <Text style={{ fontSize: 16, fontWeight: "900", color: colors.text }}>
        {title}
      </Text>
      {subtitle ? (
        <>
          <View style={{ height: 6 }} />
          <Text style={{ color: colors.textMuted, lineHeight: 18 }}>
            {subtitle}
          </Text>
        </>
      ) : null}

      <View style={{ height: 14 }} />
      {children}
    </View>
  );
}

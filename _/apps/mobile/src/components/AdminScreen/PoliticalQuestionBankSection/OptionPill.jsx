import React from "react";
import { TouchableOpacity, Text } from "react-native";

export function OptionPill({ active, label, onPress, colors }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? colors.accent : colors.borderLight,
        backgroundColor: active ? colors.accent : colors.background,
      }}
    >
      <Text
        style={{
          color: active ? "white" : colors.text,
          fontSize: 12,
          fontWeight: "900",
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

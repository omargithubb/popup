import React from "react";
import { TouchableOpacity, Text } from "react-native";

export function SecondaryButton({ label, onPress, disabled, colors }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: colors.background,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.borderLight,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <Text style={{ color: colors.text, fontSize: 14, fontWeight: "900" }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

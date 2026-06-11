import React from "react";
import { TouchableOpacity, Text } from "react-native";

export function PrimaryButton({ label, onPress, disabled, colors }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: colors.accent,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: "center",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <Text style={{ color: "white", fontSize: 14, fontWeight: "900" }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

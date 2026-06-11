import React from "react";
import { TextInput } from "react-native";

export function TextField({
  value,
  onChangeText,
  placeholder,
  multiline,
  colors,
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      multiline={multiline}
      style={{
        borderWidth: 1,
        borderColor: colors.borderLight,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        minHeight: multiline ? 88 : 44,
        color: colors.text,
        backgroundColor: colors.background,
      }}
    />
  );
}

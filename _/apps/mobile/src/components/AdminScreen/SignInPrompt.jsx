import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export function SignInPrompt({ onSignIn, colors }) {
  return (
    <View
      style={{
        marginBottom: 16,
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        padding: 16,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: "800",
          color: colors.text,
        }}
      >
        Sign in required
      </Text>
      <View style={{ height: 6 }} />
      <Text
        style={{
          fontSize: 13,
          color: colors.textSecondary,
          lineHeight: 18,
        }}
      >
        AI generation is an admin tool. Please sign in to continue.
      </Text>
      <View style={{ height: 12 }} />
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onSignIn}
        style={{
          backgroundColor: colors.accent,
          borderRadius: 12,
          paddingVertical: 12,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: "white",
            fontSize: 14,
            fontWeight: "800",
          }}
        >
          Sign in
        </Text>
      </TouchableOpacity>
    </View>
  );
}

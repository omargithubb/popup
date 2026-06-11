import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export function NotAuthorizedView({
  signedInEmail,
  onGoHome,
  onSignOut,
  colors,
  insets,
}) {
  return (
    <View
      style={{
        paddingTop: insets.top + 24,
        paddingHorizontal: 20,
      }}
    >
      <Text style={{ fontSize: 24, fontWeight: "800", color: colors.text }}>
        Not authorized
      </Text>
      <View style={{ height: 8 }} />
      <Text
        style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 20 }}
      >
        This area is only for admin users.
      </Text>
      <View style={{ height: 14 }} />
      <Text style={{ fontSize: 13, color: colors.textMuted }}>
        Signed in as {signedInEmail || "(unknown)"}.
      </Text>

      <View style={{ height: 18 }} />

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onGoHome}
        style={{
          backgroundColor: colors.accent,
          borderRadius: 12,
          paddingVertical: 12,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontSize: 14, fontWeight: "800" }}>
          Go to Home
        </Text>
      </TouchableOpacity>

      <View style={{ height: 10 }} />

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onSignOut}
        style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 12,
          paddingVertical: 12,
          alignItems: "center",
          borderWidth: 1,
          borderColor: colors.borderLight,
        }}
      >
        <Text style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}>
          Sign out
        </Text>
      </TouchableOpacity>
    </View>
  );
}

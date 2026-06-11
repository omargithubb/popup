import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Send } from "lucide-react-native";

export function CreateSurveyButton({ onPress, isLoading, colors, insets }) {
  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: insets.bottom + 16,
        backgroundColor: colors.background,
        borderTopWidth: 1,
        borderTopColor: colors.border,
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: colors.accent,
          borderRadius: 16,
          paddingVertical: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
        activeOpacity={0.8}
        onPress={onPress}
        disabled={isLoading}
      >
        <Send size={20} color="white" />
        <Text
          style={{
            color: "white",
            fontSize: 16,
            fontWeight: "600",
            marginLeft: 8,
          }}
        >
          {isLoading ? "Creating..." : "Create & Send Survey"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

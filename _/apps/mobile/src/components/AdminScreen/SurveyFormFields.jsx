import React from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Target } from "lucide-react-native";

export function SurveyFormFields({
  title,
  setTitle,
  description,
  setDescription,
  expiresInHours,
  setExpiresInHours,
  selectedTargetCount,
  onTargetingPress,
  colors,
}) {
  return (
    <>
      <View style={{ marginBottom: 20 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
            marginBottom: 8,
          }}
        >
          Survey Title
        </Text>
        <TextInput
          style={{
            backgroundColor: colors.cardBackground,
            borderWidth: 1,
            borderColor: colors.borderInput,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 15,
            color: colors.text,
          }}
          placeholder="e.g., 2024 Election Polling"
          placeholderTextColor={colors.placeholder}
          value={title}
          onChangeText={setTitle}
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
            marginBottom: 8,
          }}
        >
          Description
        </Text>
        <TextInput
          style={{
            backgroundColor: colors.cardBackground,
            borderWidth: 1,
            borderColor: colors.borderInput,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 15,
            color: colors.text,
            minHeight: 80,
            textAlignVertical: "top",
          }}
          placeholder="Brief description of the survey"
          placeholderTextColor={colors.placeholder}
          value={description}
          onChangeText={setDescription}
          multiline
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
            marginBottom: 8,
          }}
        >
          Expires In (hours)
        </Text>
        <TextInput
          style={{
            backgroundColor: colors.cardBackground,
            borderWidth: 1,
            borderColor: colors.borderInput,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 15,
            color: colors.text,
          }}
          placeholder="24"
          placeholderTextColor={colors.placeholder}
          value={expiresInHours}
          onChangeText={setExpiresInHours}
          keyboardType="number-pad"
        />
      </View>

      <TouchableOpacity
        style={{
          backgroundColor: colors.cardBackground,
          borderWidth: 1,
          borderColor: colors.borderInput,
          borderRadius: 12,
          paddingVertical: 14,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
        activeOpacity={0.7}
        onPress={onTargetingPress}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Target size={20} color={colors.accent} />
          <Text style={{ fontSize: 15, color: colors.text, marginLeft: 8 }}>
            Target Specific Groups
          </Text>
        </View>
        <Text style={{ fontSize: 13, color: colors.textMuted }}>
          {selectedTargetCount || "All"}
        </Text>
      </TouchableOpacity>
    </>
  );
}

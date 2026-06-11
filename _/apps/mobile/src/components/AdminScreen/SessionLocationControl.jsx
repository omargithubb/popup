import React from "react";
import { View, Text, TouchableOpacity, TextInput } from "react-native";

export function SessionLocationControl({
  locationDraft,
  onLocationChange,
  onSave,
  onSetAustin,
  onSetNewYork,
  isSaving,
  isLoading,
  colors,
}) {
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
        Generation location
      </Text>
      <View style={{ height: 6 }} />
      <Text
        style={{
          fontSize: 12,
          color: colors.textMuted,
          lineHeight: 16,
        }}
      >
        This sets the shared admin location used for AI source picking (and
        optional local targeting).
      </Text>

      <View style={{ height: 12 }} />

      <TextInput
        value={locationDraft}
        onChangeText={onLocationChange}
        placeholder={isLoading ? "Loading…" : "United States"}
        placeholderTextColor={colors.placeholder}
        style={{
          backgroundColor: colors.cardBackground,
          borderWidth: 1,
          borderColor: colors.borderInput,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontSize: 14,
          color: colors.text,
        }}
      />

      <View style={{ height: 10 }} />

      <View style={{ flexDirection: "row", gap: 10 }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onSetAustin}
          style={{
            flex: 1,
            backgroundColor: colors.border,
            borderRadius: 12,
            paddingVertical: 10,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 13,
              fontWeight: "800",
            }}
          >
            Austin, TX
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onSetNewYork}
          style={{
            flex: 1,
            backgroundColor: colors.border,
            borderRadius: 12,
            paddingVertical: 10,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 13,
              fontWeight: "800",
            }}
          >
            New York, NY
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 10 }} />

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onSave}
        disabled={isSaving || !String(locationDraft || "").trim()}
        style={{
          backgroundColor: colors.accent,
          borderRadius: 12,
          paddingVertical: 12,
          alignItems: "center",
          opacity: isSaving || !String(locationDraft || "").trim() ? 0.7 : 1,
        }}
      >
        <Text
          style={{
            color: "white",
            fontSize: 14,
            fontWeight: "900",
          }}
        >
          {isSaving ? "Saving…" : "Save generation location"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

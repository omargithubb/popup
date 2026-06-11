// Forces the reviewer to pick a reason when rejecting a pending survey

import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { X } from "lucide-react-native";

const REJECTION_REASONS = [
  {
    key: "biased",
    label: "Biased or leading questions",
    description: "Framing pushes respondents toward a specific answer.",
  },
  {
    key: "not_newsworthy",
    label: "Not newsworthy or relevant",
    description: "Topic isn't timely, current, or interesting to our audience.",
  },
  {
    key: "poor_quality",
    label: "Poor question quality",
    description: "Questions are confusing, vague, or grammatically off.",
  },
  {
    key: "inappropriate",
    label: "Inappropriate content",
    description: "Topic or language is offensive or unsuitable.",
  },
  {
    key: "duplicate",
    label: "Duplicate or too similar",
    description: "A very similar poll already exists or was recently run.",
  },
  {
    key: "bad_options",
    label: "Answer options are imbalanced",
    description: "Options don't cover the realistic range of user opinions.",
  },
  {
    key: "other",
    label: "Other",
    description: "Describe the issue in the text field below.",
  },
];

export function RejectionReasonModal({
  visible,
  onClose,
  onConfirm,
  isUpdating,
  colors,
  insets,
}) {

    const safeInsets = insets ?? { top: 0, bottom: 0, left: 0, right: 0 };

  const [selectedKey, setSelectedKey] = useState(null);
  const [otherText, setOtherText] = useState("");

  const canConfirm =
    selectedKey !== null &&
    (selectedKey !== "other" || otherText.trim().length > 3);

  const handleConfirm = () => {
    if (!canConfirm) return;

    const reason =
      selectedKey === "other"
        ? otherText.trim()
        : REJECTION_REASONS.find((r) => r.key === selectedKey)?.label || "";

    onConfirm(reason);

    // Reset for next use
    setSelectedKey(null);
    setOtherText("");
  };

  const handleClose = () => {
    setSelectedKey(null);
    setOtherText("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={{ flex: 1, backgroundColor: colors.background }}>

        {/* Header */}
        <View
          style={{
            paddingTop: safeInsets.top + 16,
            paddingHorizontal: 20,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: "900", color: colors.text }}>
              Reason for rejection
            </Text>
            <Text style={{ marginTop: 3, fontSize: 12, color: colors.textMuted }}>
              Helps improve AI-generated polls over time.
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleClose}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Reason list */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 18,
            paddingBottom: safeInsets.bottom + 100,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {REJECTION_REASONS.map((reason) => {
            const isSelected = selectedKey === reason.key;
            return (
              <TouchableOpacity
                key={reason.key}
                onPress={() => setSelectedKey(reason.key)}
                activeOpacity={0.85}
                style={{
                  backgroundColor: isSelected
                    ? colors.accent + "15"
                    : colors.cardBackground,
                  borderWidth: 2,
                  borderColor: isSelected ? colors.accent : colors.cardBorder,
                  borderRadius: 12,
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  marginBottom: 10,
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: 12,
                }}
              >
                {/* Radio dot */}
                <View
                  style={{
                    marginTop: 2,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    borderWidth: 2,
                    borderColor: isSelected ? colors.accent : colors.borderLight,
                    backgroundColor: isSelected ? colors.accent : "transparent",
                    flexShrink: 0,
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 14,
                      fontWeight: isSelected ? "800" : "600",
                      lineHeight: 19,
                    }}
                  >
                    {reason.label}
                  </Text>
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontSize: 12,
                      lineHeight: 16,
                      marginTop: 3,
                    }}
                  >
                    {reason.description}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Free-text input — only shown when "Other" is selected */}
          {selectedKey === "other" ? (
            <TextInput
              value={otherText}
              onChangeText={setOtherText}
              placeholder="Describe the issue in a few words…"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              style={{
                borderWidth: 1,
                borderColor: colors.borderInput,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                color: colors.text,
                backgroundColor: colors.cardBackground,
                fontSize: 14,
                lineHeight: 20,
                minHeight: 100,
                textAlignVertical: "top",
                marginBottom: 6,
              }}
            />
          ) : null}
        </ScrollView>

        {/* Sticky action bar */}
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: safeInsets.bottom + 16,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.background,
            flexDirection: "row",
            gap: 10,
          }}
        >
          <TouchableOpacity
            onPress={handleClose}
            activeOpacity={0.8}
            disabled={isUpdating}
            style={{
              flex: 1,
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor: colors.borderLight,
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <Text style={{ color: colors.text, fontWeight: "800" }}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleConfirm}
            activeOpacity={0.8}
            disabled={!canConfirm || isUpdating}
            style={{
              flex: 1,
              backgroundColor: canConfirm ? "#ef4444" : colors.borderLight,
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
              opacity: isUpdating ? 0.6 : 1,
            }}
          >
            {isUpdating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text
                style={{
                  color: canConfirm ? "white" : colors.textMuted,
                  fontWeight: "800",
                }}
              >
                Confirm rejection
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
import React from "react";
import { View, Text, TouchableOpacity, TextInput } from "react-native";
import { SecondaryButton } from "./SecondaryButton";

export function SavedQuestionCard({
  question,
  deleteQuestion,
  sendQuestionNow,
  scheduleQuestion,
  dispatchDrafts,
  setDispatchDrafts,
  onSendQuestionNow,
  onDeleteQuestion,
  onScheduleQuestion,
  colors,
}) {
  const id = question?.id;
  const renderedText =
    typeof question?.renderedText === "string" ? question.renderedText : "";
  const base = typeof question?.baseText === "string" ? question.baseText : "";
  const opts = Array.isArray(question?.options) ? question.options : [];

  const previewText = renderedText || base;
  const optionsLabel = opts.length > 0 ? opts.join(" • ") : "(none)";

  const deletingThis =
    deleteQuestion.isPending &&
    Number(deleteQuestion.variables?.id) === Number(id);

  const sendingThis =
    sendQuestionNow.isPending &&
    Number(sendQuestionNow.variables?.id) === Number(id);

  const schedulingThis =
    scheduleQuestion.isPending &&
    Number(scheduleQuestion.variables?.id) === Number(id);

  const d = dispatchDrafts?.[String(id)] || {};
  const sendAtDraft = typeof d?.sendAt === "string" ? d.sendAt : "";
  const countryDraft = typeof d?.country === "string" ? d.country : "";

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.borderLight,
        borderRadius: 14,
        padding: 12,
        backgroundColor: colors.background,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>
          Bank #{id}
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSendQuestionNow(id)}
            disabled={sendingThis}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: colors.accent,
              opacity: sendingThis ? 0.6 : 1,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 12,
                fontWeight: "900",
              }}
            >
              {sendingThis ? "Sending…" : "Send"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onDeleteQuestion(id)}
            disabled={deletingThis}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: "rgba(239, 68, 68, 0.35)",
              backgroundColor: "rgba(239, 68, 68, 0.12)",
              opacity: deletingThis ? 0.6 : 1,
            }}
          >
            <Text
              style={{
                color: "rgba(254, 226, 226, 1)",
                fontSize: 12,
                fontWeight: "900",
              }}
            >
              {deletingThis ? "Deleting…" : "Delete"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 6 }} />
      <Text style={{ color: colors.text, fontWeight: "900" }}>Preview</Text>
      <View style={{ height: 4 }} />
      <Text style={{ color: colors.textSecondary, lineHeight: 20 }}>
        {previewText}
      </Text>

      <View style={{ height: 10 }} />
      <Text style={{ color: colors.textMuted, fontSize: 12 }}>
        Options: {optionsLabel}
      </Text>

      <View style={{ height: 12 }} />
      <Text style={{ color: colors.textMuted, fontSize: 12 }}>
        Send to only one country (optional)
      </Text>
      <View style={{ height: 8 }} />
      <TextInput
        value={countryDraft}
        onChangeText={(t) =>
          setDispatchDrafts((prev) => ({
            ...prev,
            [String(id)]: {
              sendAt:
                typeof prev?.[String(id)]?.sendAt === "string"
                  ? prev[String(id)].sendAt
                  : "",
              country: t,
            },
          }))
        }
        placeholder="Leave blank = all countries"
        placeholderTextColor={colors.textMuted}
        style={{
          borderWidth: 1,
          borderColor: colors.borderLight,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 10,
          color: colors.text,
          backgroundColor: colors.background,
        }}
      />

      <View style={{ height: 12 }} />
      <Text style={{ color: colors.textMuted, fontSize: 12 }}>
        Schedule (UTC)
      </Text>
      <View style={{ height: 8 }} />
      <TextInput
        value={sendAtDraft}
        onChangeText={(t) =>
          setDispatchDrafts((prev) => ({
            ...prev,
            [String(id)]: {
              sendAt: t,
              country:
                typeof prev?.[String(id)]?.country === "string"
                  ? prev[String(id)].country
                  : "",
            },
          }))
        }
        placeholder="2026-03-01T15:30"
        placeholderTextColor={colors.textMuted}
        style={{
          borderWidth: 1,
          borderColor: colors.borderLight,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 10,
          color: colors.text,
          backgroundColor: colors.background,
        }}
      />
      <View style={{ height: 10 }} />
      <SecondaryButton
        label={schedulingThis ? "Scheduling…" : "Schedule"}
        onPress={() => onScheduleQuestion(id)}
        disabled={schedulingThis || !sendAtDraft.trim()}
        colors={colors}
      />
    </View>
  );
}

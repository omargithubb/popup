/*
Panel page that opens up when admin clicks review on a survey.
*/

import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  Linking,
} from "react-native";
import { X, Check, CheckCircle2 } from "lucide-react-native";

// Every item must be ticked before Approve unlocks

const REVIEW_CHECKLIST = [
  {
    key: "unbiased",
    label: "Questions are unbiased and fair",
    hint: "No leading language or loaded framing.",
  },
  {
    key: "newsworthy",
    label: "Topic is timely and relevant",
    hint: "The subject is currently newsworthy for our audience.",
  },
  {
    key: "clear",
    label: "Questions are clearly worded",
    hint: "A typical user can understand each question without extra context.",
  },
  {
    key: "appropriate",
    label: "Content is appropriate for all users",
    hint: "No graphic, hateful, or illegal subject matter.",
  },
  {
    key: "options",
    label: "Answer options are balanced",
    hint: "Options represent the realistic range of user opinions.",
  },
];


function SectionLabel({ children, colors }) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontWeight: "900",
        letterSpacing: 0.8,
        color: colors.textMuted,
        textTransform: "uppercase",
        marginBottom: 8,
      }}
    >
      {children}
    </Text>
  );
}

function ChecklistRow({ item, checked, onToggle, colors, isLast }) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.75}
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 12,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: colors.borderLight,
        gap: 12,
      }}
    >
      <View
        style={{
          marginTop: 1,
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: checked ? colors.accent : colors.borderLight,
          backgroundColor: checked ? colors.accent : "transparent",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {checked ? <Check size={13} color="white" strokeWidth={3} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: checked ? colors.text : colors.textSecondary,
            fontSize: 14,
            fontWeight: checked ? "700" : "400",
            lineHeight: 19,
          }}
        >
          {item.label}
        </Text>
        <Text
          style={{ color: colors.textMuted, fontSize: 12, lineHeight: 16, marginTop: 2 }}
        >
          {item.hint}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function QuestionCard({ question, index, colors }) {
  const isAwareness = question?.questionType === "awareness";
  const options = Array.isArray(question?.options) ? question.options : [];
  const spicy = Number(question?.spicyScore) || 0;
  const spicyLabel =
    spicy > 0 ? "🌶".repeat(Math.min(Math.max(Math.floor(spicy), 1), 5)) : null;

  return (
    <View
      style={{
        backgroundColor: colors.cardBackground,
        borderWidth: 1,
        borderColor: isAwareness ? colors.accent : colors.cardBorder,
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 999,
            backgroundColor: isAwareness ? colors.accent + "22" : colors.background,
            borderWidth: 1,
            borderColor: isAwareness ? colors.accent : colors.borderLight,
          }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: "900",
              color: isAwareness ? colors.accent : colors.textMuted,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            {isAwareness ? "Awareness gate" : `Question ${index + 1}`}
          </Text>
        </View>
        {spicyLabel ? (
          <Text style={{ fontSize: 13 }}>{spicyLabel}</Text>
        ) : null}
      </View>

      <Text
        style={{ color: colors.text, fontSize: 15, fontWeight: "700", lineHeight: 21 }}
      >
        {question?.text || ""}
      </Text>

      {options.length > 0 ? (
        <View style={{ marginTop: 10, gap: 5 }}>
          {options.map((opt, oIdx) => (
            <View key={oIdx} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: colors.textMuted,
                  flexShrink: 0,
                }}
              />
              <Text
                style={{ color: colors.textSecondary, fontSize: 13, lineHeight: 18, flex: 1 }}
              >
                {typeof opt === "string" ? opt : ""}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function SurveyReviewModal({
  visible,
  onClose,
  onApprove,
  onReject,
  survey,
  details,
  detailsLoading,
  detailsError,
  isUpdating,
  colors,
  insets,
}) {

    const safeInsets = insets ?? { top: 0, bottom: 0, left: 0, right: 0 };

  const [checklist, setChecklist] = useState({});
  const toggle = (key) => setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  const allChecked = REVIEW_CHECKLIST.every((item) => checklist[item.key]);

  const questions = Array.isArray(details?.questions) ? details.questions : [];
  const sourceLinks = Array.isArray(details?.sourceLinks) ? details.sourceLinks : [];
  const targeting = details?.targetDemographics || {};
  const targetingPills = [
    ...(Array.isArray(targeting.ageRanges) ? targeting.ageRanges : []),
    ...(Array.isArray(targeting.political) ? targeting.political : []),
    ...(Array.isArray(targeting.regions) ? targeting.regions : []),
    ...(Array.isArray(targeting.interests) ? targeting.interests.slice(0, 4) : []),
    ...(typeof targeting.occupation === "string" && targeting.occupation
      ? [targeting.occupation]
      : []),
  ];

  const handleApprovePress = () => {
    if (!allChecked) {
      Alert.alert(
        "Checklist incomplete",
        "Please tick all review items before approving this poll.",
      );
      return;
    }
    onApprove();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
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
              Full review
            </Text>
            <Text style={{ marginTop: 2, fontSize: 12, color: colors.textMuted }}>
              Complete the checklist to unlock approval
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <X size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Scrollable body */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: safeInsets.bottom + 120,
          }}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={{ fontSize: 20, fontWeight: "900", color: colors.text, lineHeight: 26 }}
          >
            {survey?.title || "Untitled"}
          </Text>

          {survey?.description ? (
            <Text
              style={{
                marginTop: 8,
                fontSize: 14,
                color: colors.textSecondary,
                lineHeight: 20,
              }}
            >
              {survey.description}
            </Text>
          ) : null}

          <View style={{ height: 22 }} />

          {/* Targeting */}
          {targetingPills.length > 0 ? (
            <>
              <SectionLabel colors={colors}>Target audience</SectionLabel>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
                {targetingPills.map((v, i) => (
                  <View
                    key={`${v}-${i}`}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: colors.cardBackground,
                      borderWidth: 1,
                      borderColor: colors.borderLight,
                    }}
                  >
                    <Text style={{ color: colors.text, fontSize: 12, fontWeight: "700" }}>
                      {v}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {/* All questions */}
          <SectionLabel colors={colors}>All questions ({questions.length})</SectionLabel>

          {detailsLoading ? (
            <View style={{ paddingVertical: 24, alignItems: "center" }}>
              <ActivityIndicator color={colors.accent} />
              <Text style={{ marginTop: 8, color: colors.textMuted, fontSize: 13 }}>
                Loading questions…
              </Text>
            </View>
          ) : detailsError ? (
            <View
              style={{
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                borderRadius: 12,
                padding: 14,
                marginBottom: 12,
              }}
            >
              <Text style={{ color: colors.textMuted, fontSize: 13 }}>
                Could not load full question details.
              </Text>
            </View>
          ) : questions.length === 0 ? (
            <Text style={{ color: colors.textMuted, fontSize: 13, marginBottom: 12 }}>
              No questions found.
            </Text>
          ) : (
            questions.map((q, idx) => (
              <QuestionCard key={q?.id ?? idx} question={q} index={idx} colors={colors} />
            ))
          )}

          {/* Sources */}
          {sourceLinks.length > 0 ? (
            <>
              <View style={{ height: 10 }} />
              <SectionLabel colors={colors}>Sources ({sourceLinks.length})</SectionLabel>
              {sourceLinks.map((s, idx) => {
                const link = typeof s?.link === "string" ? s.link : "";
                const title = typeof s?.title === "string" ? s.title : "";
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (!link) return;
                      Linking.openURL(link).catch(() => Alert.alert("Could not open link"));
                    }}
                    style={{
                      backgroundColor: colors.cardBackground,
                      borderWidth: 1,
                      borderColor: colors.cardBorder,
                      borderRadius: 12,
                      padding: 12,
                      marginBottom: 8,
                    }}
                  >
                    <Text
                      style={{ color: colors.text, fontSize: 13, fontWeight: "700", lineHeight: 18 }}
                      numberOfLines={2}
                    >
                      {title || link}
                    </Text>
                    {title && link ? (
                      <Text
                        style={{ color: colors.accent, fontSize: 11, marginTop: 4 }}
                        numberOfLines={1}
                      >
                        {link}
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </>
          ) : null}

          {/* Checklist */}
          <View style={{ height: 20 }} />
          <SectionLabel colors={colors}>Review checklist</SectionLabel>
          <View
            style={{
              backgroundColor: colors.cardBackground,
              borderWidth: 2,
              borderColor: allChecked ? colors.accent : colors.cardBorder,
              borderRadius: 14,
              paddingHorizontal: 14,
              marginBottom: 12,
              overflow: "hidden",
            }}
          >
            {REVIEW_CHECKLIST.map((item, i) => (
              <ChecklistRow
                key={item.key}
                item={item}
                checked={!!checklist[item.key]}
                onToggle={() => toggle(item.key)}
                isLast={i === REVIEW_CHECKLIST.length - 1}
                colors={colors}
              />
            ))}
          </View>

          {allChecked ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 2 }}>
              <CheckCircle2 size={15} color={colors.accent} />
              <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "700" }}>
                All checks passed — approval unlocked
              </Text>
            </View>
          ) : (
            <Text style={{ color: colors.textMuted, fontSize: 12, paddingHorizontal: 2 }}>
              Tick every item above to unlock the Approve button.
            </Text>
          )}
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
            onPress={onReject}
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
              opacity: isUpdating ? 0.5 : 1,
            }}
          >
            <Text style={{ color: colors.text, fontWeight: "800" }}>Reject</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleApprovePress}
            activeOpacity={0.8}
            disabled={isUpdating}
            style={{
              flex: 1,
              backgroundColor: allChecked ? colors.accent : colors.borderLight,
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
              opacity: isUpdating ? 0.5 : 1,
            }}
          >
            {isUpdating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text
                style={{
                  color: allChecked ? "white" : colors.textMuted,
                  fontWeight: "800",
                }}
              >
                Approve
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
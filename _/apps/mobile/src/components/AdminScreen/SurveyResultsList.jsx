import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { formatDateTime } from "@/utils/formatDateTime";

function SignificanceBadge({ significance, responded, colors }) {
  if (!significance || typeof significance.requiredSampleSize !== "number") {
    return null;
  }

  const required = significance.requiredSampleSize;
  const safeResponded = typeof responded === "number" ? responded : 0;

  const progressRaw = required > 0 ? safeResponded / required : 0;
  const progress = Math.max(0, Math.min(1, progressRaw));
  const isGood = !!significance.isSignificant;

  const size = 24;
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  const dashOffset = c * (1 - progress);
  const ringColor = isGood ? "#16A34A" : colors.accent;

  const label = isGood
    ? `σ significant (${safeResponded}/${required})`
    : `σ ${safeResponded}/${required} needed`;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 8,
      }}
    >
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.borderLight}
            strokeWidth={stroke}
            fill="transparent"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={ringColor}
            strokeWidth={stroke}
            fill="transparent"
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            rotation={-90}
            originX={size / 2}
            originY={size / 2}
          />
        </Svg>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "800", color: ringColor }}>
            σ
          </Text>
        </View>
      </View>

      <Text style={{ fontSize: 12, color: colors.textSecondary }}>{label}</Text>
    </View>
  );
}

export function SurveyResultsList({
  surveys,
  isLoading,
  onSurveyPress,
  colors,
  insets,
}) {
  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: insets.bottom + 100,
      }}
      showsVerticalScrollIndicator={false}
    >
      {isLoading ? (
        <Text style={{ color: colors.textSecondary }}>Loading…</Text>
      ) : surveys.length === 0 ? (
        <Text style={{ color: colors.textSecondary }}>No surveys yet.</Text>
      ) : (
        surveys.map((s) => {
          const created = formatDateTime(s.createdAt);
          const lastVote = formatDateTime(s.lastVoteAt);
          const statusText = s.status ? String(s.status).toUpperCase() : "";

          const invitedKnown = typeof s.invitedCount === "number";
          const invitedText = invitedKnown ? s.invitedCount : "—";

          const responded =
            typeof s.participantCount === "number" ? s.participantCount : 0;
          const rateText = invitedKnown
            ? `${typeof s.responseRatePct === "number" ? s.responseRatePct : 0}%`
            : "—";

          return (
            <TouchableOpacity
              key={s.id}
              style={{
                backgroundColor: colors.cardBackground,
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                marginBottom: 12,
              }}
              activeOpacity={0.8}
              onPress={() => onSurveyPress(s.id)}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 8,
                  gap: 10,
                }}
              >
                <Text
                  style={{
                    flex: 1,
                    fontSize: 16,
                    fontWeight: "700",
                    color: colors.text,
                  }}
                  numberOfLines={2}
                >
                  {s.title}
                </Text>
                {!!statusText && (
                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: colors.borderLight,
                      backgroundColor: colors.background,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: colors.textSecondary,
                      }}
                    >
                      {statusText}
                    </Text>
                  </View>
                )}
              </View>

              <Text style={{ fontSize: 12, color: colors.textMuted }}>
                Created: {created}
              </Text>
              <Text style={{ fontSize: 12, color: colors.textMuted }}>
                Last vote: {lastVote}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 10,
                  marginTop: 10,
                }}
              >
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  Responded: {responded}
                </Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  Invited: {invitedText}
                </Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  Rate: {rateText}
                </Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  Results views: {s.resultViewCount ?? 0}
                </Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  Taking now: {s.currentSurveyViewers ?? 0}
                </Text>
              </View>

              <SignificanceBadge
                significance={s.significance}
                responded={responded}
                colors={colors}
              />

              <Text
                style={{
                  fontSize: 12,
                  color: colors.accent,
                  fontWeight: "600",
                  marginTop: 12,
                }}
              >
                Tap to open results →
              </Text>
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
}

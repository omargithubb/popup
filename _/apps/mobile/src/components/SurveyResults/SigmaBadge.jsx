import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Info } from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";

export function SigmaBadge({ significance, colors }) {
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  if (!significance) return null;

  const required = Number.isFinite(Number(significance?.requiredSampleSize))
    ? Number(significance.requiredSampleSize)
    : null;

  const responded = Number.isFinite(Number(significance?.responded))
    ? Number(significance.responded)
    : 0;

  if (!required) return null;

  const progressRaw = required > 0 ? responded / required : 0;
  const progress = Math.max(0, Math.min(1, progressRaw));

  const isSignificant = significance?.isSignificant === true;

  const brandBlue = "#7DF9FF";
  const ringColor = brandBlue;

  const labelRight = isSignificant
    ? "Significant"
    : `${Math.round(progress * 100)}%`;

  const progressText = isSignificant
    ? "Significance reached"
    : `${Math.round(progress * 100)}% to significance`;

  const popSource =
    significance?.populationSource === "US_CENSUS_ADULTS_18_PLUS"
      ? "US adults 18+ (Census)"
      : significance?.populationSource === "APP_ELIGIBLE_USERS"
        ? "Eligible users (app)"
        : "";

  const populationSizeUsed = Number.isFinite(
    Number(significance?.populationSizeUsed),
  )
    ? Number(significance.populationSizeUsed)
    : null;
  const populationSizeUsedText =
    populationSizeUsed != null ? populationSizeUsed.toLocaleString() : "—";

  const assumptions = significance?.assumptions || null;
  const confidenceText =
    assumptions && Number.isFinite(Number(assumptions?.confidenceLevelPct))
      ? `${Number(assumptions.confidenceLevelPct)}%`
      : "95%";
  const zText =
    assumptions && Number.isFinite(Number(assumptions?.z))
      ? String(assumptions.z)
      : "1.96";
  const pText =
    assumptions && Number.isFinite(Number(assumptions?.p))
      ? String(assumptions.p)
      : "0.5";
  const moeText =
    assumptions && Number.isFinite(Number(assumptions?.marginOfErrorPct))
      ? `±${Number(assumptions.marginOfErrorPct)}%`
      : "±5%";

  const size = 36;
  const strokeWidth = 4;
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const c = 2 * Math.PI * r;
  const dashOffset = c * (1 - progress);

  const glowStyle = isSignificant
    ? {
        shadowColor: brandBlue,
        shadowOpacity: 0.7,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 0 },
        elevation: 12,
        borderColor: brandBlue,
      }
    : null;

  return (
    <View
      style={{
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        gap: 12,
        ...(glowStyle || {}),
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
        <View style={{ width: size, height: size }}>
          <Svg width={size} height={size}>
            <Circle
              cx={cx}
              cy={cy}
              r={r}
              stroke={colors.borderLight}
              strokeWidth={strokeWidth}
              fill="none"
            />
            <Circle
              cx={cx}
              cy={cy}
              r={r}
              stroke={ringColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${c}`}
              strokeDashoffset={dashOffset}
              fill="none"
              rotation={-90}
              originX={cx}
              originY={cy}
            />
          </Svg>
          <View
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
            <Text
              style={{ fontSize: 14, fontWeight: "900", color: colors.text }}
            >
              σ
            </Text>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text
              style={{ fontSize: 14, fontWeight: "800", color: colors.text }}
            >
              Statistical significance
            </Text>
            <TouchableOpacity
              onPress={() => setIsInfoOpen((v) => !v)}
              activeOpacity={0.8}
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                borderWidth: 1,
                borderColor: colors.borderLight,
                backgroundColor: colors.background,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Info size={14} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <Text
            style={{ marginTop: 2, fontSize: 13, color: colors.textSecondary }}
          >
            {progressText}
          </Text>
          <Text style={{ marginTop: 2, fontSize: 12, color: colors.textMuted }}>
            Tap info for details
          </Text>
        </View>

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
          <Text style={{ fontSize: 12, fontWeight: "800", color: ringColor }}>
            {labelRight}
          </Text>
        </View>
      </View>

      {isInfoOpen ? (
        <View
          style={{
            marginTop: 2,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.borderLight,
            backgroundColor: colors.background,
            padding: 12,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "800", color: colors.text }}>
            Calculation details
          </Text>
          <View style={{ marginTop: 6, gap: 2 }}>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              Responses: {responded}/{required}
            </Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              Method: Cochran + finite population correction
            </Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              Population (N): {populationSizeUsedText}
            </Text>
            {popSource ? (
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                Sampling population: {popSource}
              </Text>
            ) : null}
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              Confidence level: {confidenceText} (z={zText})
            </Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              p: {pText}
            </Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              Margin of error: {moeText}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

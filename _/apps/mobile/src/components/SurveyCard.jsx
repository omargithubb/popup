import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Clock, Users } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";

function spiceLabel(score) {
  const safe = Number.isFinite(Number(score)) ? Number(score) : 3;
  const clamped = Math.min(Math.max(safe, 1), 5);
  return "🌶".repeat(clamped);
}

export default function SurveyCard({ survey, onPress, interactive = true }) {
  const { colors } = useTheme();

  const getTimeRemaining = () => {
    if (!survey.expiresAt) return "No time limit";
    const now = new Date();
    const expires = new Date(survey.expiresAt);
    const diff = expires - now;

    if (diff <= 0) return "Expired";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d remaining`;
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  const topics = Array.isArray(survey?.topics) ? survey.topics : [];
  const topicsText = topics.length > 0 ? topics.slice(0, 2).join(" • ") : null;
  const spiceText = spiceLabel(survey?.spiceScore);

  const OuterWrapper = interactive ? TouchableOpacity : View;
  const outerWrapperProps = interactive
    ? {
        activeOpacity: 0.8,
        onPress: () => {
          if (typeof onPress === "function") {
            onPress(survey);
          }
        },
      }
    : undefined;

  return (
    <OuterWrapper
      style={{
        backgroundColor: colors.cardBackground,
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.cardBorder,
        shadowColor: colors.shadowColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
      {...outerWrapperProps}
    >
      {/* Event Title */}
      <View style={{ marginBottom: 8 }}>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: colors.text,
            marginBottom: 4,
          }}
        >
          {survey.title}
        </Text>

        {/* topics + spicy rating */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 6,
            flexWrap: "wrap",
          }}
        >
          {topicsText ? (
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.borderLight,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  fontWeight: "700",
                  textTransform: "capitalize",
                }}
              >
                {topicsText}
              </Text>
            </View>
          ) : null}

          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: colors.background,
              borderWidth: 1,
              borderColor: colors.borderLight,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                color: colors.textMuted,
                fontWeight: "800",
              }}
            >
              {spiceText}
            </Text>
          </View>
        </View>

        {/* NOTE: survey.description intentionally hidden (we show story context inside the survey screen). */}
      </View>

      {/* Stats Row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 12,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: colors.borderLight,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Users size={16} color={colors.textMuted} />
          <Text
            style={{
              fontSize: 13,
              color: colors.textMuted,
              marginLeft: 6,
            }}
          >
            {survey.participantCount || 0} responses
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Clock size={16} color={colors.accent} />
          <Text
            style={{
              fontSize: 13,
              color: colors.accent,
              marginLeft: 6,
              fontWeight: "500",
            }}
          >
            {getTimeRemaining()}
          </Text>
        </View>
      </View>

      {/* Take Survey Button */}
      {interactive ? (
        <TouchableOpacity
          style={{
            backgroundColor: colors.accent,
            borderRadius: 12,
            paddingVertical: 12,
            marginTop: 12,
            alignItems: "center",
          }}
          activeOpacity={0.8}
          onPress={() => {
            if (typeof onPress === "function") {
              onPress(survey);
            }
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 15,
              fontWeight: "600",
            }}
          >
            Take Survey
          </Text>
        </TouchableOpacity>
      ) : (
        <View
          style={{
            backgroundColor: colors.accent,
            borderRadius: 12,
            paddingVertical: 12,
            marginTop: 12,
            alignItems: "center",
            opacity: 0.85,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 15,
              fontWeight: "600",
            }}
          >
            Swipe right to take
          </Text>
        </View>
      )}
    </OuterWrapper>
  );
}

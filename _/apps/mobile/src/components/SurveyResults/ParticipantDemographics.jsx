import React from "react";
import { View, Text } from "react-native";
import { Users, Flag, Calendar, MapPin, User } from "lucide-react-native";
import { formatPercent } from "@/utils/chartHelpers";

export function ParticipantDemographics({ results, colors }) {
  const demo = results?.participantDemographics || {};
  const byPolitical = demo.byPolitical || {};
  const byAge = demo.byAge || {};
  const byGender = demo.byGender || {};
  const byLocation = demo.byLocation || {};
  const byRegion = demo.byRegion || {}; // back-compat

  const renderDemoSection = (title, icon, data) => {
    const Icon = icon;
    const entries = Object.entries(data || {});
    const total = entries.reduce(
      (sum, [, count]) => sum + (Number(count) || 0),
      0,
    );

    if (total === 0) return null;

    return (
      <View style={{ marginBottom: 20 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <Icon size={16} color={colors.textSecondary} />
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: colors.text,
              marginLeft: 6,
            }}
          >
            {title}
          </Text>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {entries
            .sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0))
            .map(([label, count]) => {
              const percentage = total > 0 ? (Number(count) / total) * 100 : 0;
              return (
                <View
                  key={label}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor: colors.background,
                    borderWidth: 1,
                    borderColor: colors.borderLight,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "500",
                      color: colors.text,
                    }}
                  >
                    {label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 11,
                      color: colors.textMuted,
                      marginTop: 2,
                    }}
                  >
                    {formatPercent(percentage)} ({count})
                  </Text>
                </View>
              );
            })}
        </View>
      </View>
    );
  };

  return (
    <View
      style={{
        backgroundColor: colors.cardBackground,
        borderRadius: 16,
        padding: 20,
        marginTop: 8,
        borderWidth: 1,
        borderColor: colors.cardBorder,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <Users size={20} color={colors.accent} />
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: colors.text,
            marginLeft: 8,
          }}
        >
          Who Participated
        </Text>
      </View>

      <Text
        style={{
          fontSize: 14,
          color: colors.textSecondary,
          marginBottom: 16,
        }}
      >
        {results.totalParticipants} total{" "}
        {results.totalParticipants === 1 ? "participant" : "participants"}
      </Text>

      {renderDemoSection("Political Affiliation", Flag, byPolitical)}
      {renderDemoSection("Age Range", Calendar, byAge)}
      {renderDemoSection("Gender", User, byGender)}
      {renderDemoSection("Location", MapPin, byLocation)}

      {/* Back-compat: show region only if location isn't available */}
      {Object.keys(byLocation).length === 0
        ? renderDemoSection("US Region", MapPin, byRegion)
        : null}
    </View>
  );
}

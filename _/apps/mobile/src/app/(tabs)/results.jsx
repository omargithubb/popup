import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BarChart3, Users, Flag, Calendar, MapPin } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import { useQuery } from "@tanstack/react-query";
import EmptyState from "@/components/EmptyState";
import { fetchWithSession } from "@/utils/session";

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  // Results tab shows surveys the user did NOT vote on.
  // Uses x-session-id so backend can exclude answered surveys.
  const {
    data: surveys = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["surveys", "completed", "unvoted"],
    queryFn: async () => {
      const response = await fetchWithSession(
        "/api/surveys?status=completed&excludeAnswered=true",
      );
      if (!response.ok) {
        throw new Error("Failed to fetch surveys");
      }
      return response.json();
    },
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const renderSummary = (summary, totalParticipants) => {
    if (!summary || !totalParticipants) return null;

    const political = summary.topPolitical?.label;
    const age = summary.topAge?.label;
    const region = summary.topRegion?.label;

    if (!political && !age && !region) return null;

    return (
      <View style={{ marginTop: 12, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Users size={14} color={colors.textMuted} />
          <Text
            style={{ fontSize: 12, color: colors.textMuted, marginLeft: 6 }}
          >
            {totalParticipants}{" "}
            {totalParticipants === 1 ? "response" : "responses"}
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {political && (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Flag size={12} color={colors.textMuted} />
              <Text
                style={{ fontSize: 11, color: colors.textMuted, marginLeft: 4 }}
              >
                {political}
              </Text>
            </View>
          )}
          {age && (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Calendar size={12} color={colors.textMuted} />
              <Text
                style={{ fontSize: 11, color: colors.textMuted, marginLeft: 4 }}
              >
                {age}
              </Text>
            </View>
          )}
          {region && (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <MapPin size={12} color={colors.textMuted} />
              <Text
                style={{ fontSize: 11, color: colors.textMuted, marginLeft: 4 }}
              >
                {region}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: colors.background,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "700",
            color: colors.text,
            marginBottom: 4,
          }}
        >
          Results
        </Text>
        <Text
          style={{
            fontSize: 15,
            color: colors.textSecondary,
          }}
        >
          Surveys you can view (you didn’t vote)
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <Text style={{ color: colors.textSecondary, textAlign: "center" }}>
            Loading surveys...
          </Text>
        ) : surveys.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No surveys to view yet"
            subtitle="When a survey closes, it can appear here for you to browse"
          />
        ) : (
          surveys.map((survey) => (
            <TouchableOpacity
              key={survey.id}
              style={{
                backgroundColor: colors.cardBackground,
                borderRadius: 16,
                padding: 16,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
              activeOpacity={0.7}
              onPress={() => router.push(`/results/${survey.id}`)}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: colors.text,
                  marginBottom: 6,
                }}
              >
                {survey.title}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.textSecondary,
                  lineHeight: 20,
                }}
                numberOfLines={2}
              >
                {survey.description}
              </Text>

              {renderSummary(
                survey.demographicSummary,
                survey.participantCount,
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

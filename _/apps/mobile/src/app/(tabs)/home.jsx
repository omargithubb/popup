import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  TrendingUp,
  MessageSquare,
  History,
  ChevronRight,
  BarChart3,
} from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import EmptyState from "@/components/EmptyState";
import SurveyCard from "@/components/SurveyCard";
import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";


function formatCountCompact(n) {
  if (!Number.isFinite(n) || n <= 0) return "0";

  if (n < 1000) {
    return String(n);
  }

  if (n < 10000) {
    // 1.0k - 9.9k (max 2 digits)
    const rounded = Math.floor(n / 100) / 10;
    const str = String(rounded);
    const cleaned = str.endsWith(".0") ? str.slice(0, -2) : str;
    return `${cleaned}k`;
  }

  if (n < 100000) {
    // 10k - 99k (max 2 digits)
    return `${Math.floor(n / 1000)}k`;
  }

  if (n < 1000000) {
    // Avoid 3+ digits like 100k in parentheses
    return "99k+";
  }

  return "1M+";
}

export default function HomeScreen() {

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch live surveys (filtered by admin targeting using x-session-id)
  const { data: surveys = [], refetch } = useQuery({
    queryKey: ["surveys", "live"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/surveys?status=live");
      if (!response.ok) {
        throw new Error("Failed to fetch surveys");
      }
      return response.json();
    },
  });

  const latestSurveyId = surveys.length > 0 ? surveys[0].id : null;

  const { data: latestSurvey, refetch: refetchLatestSurvey } = useQuery({
    queryKey: ["survey", "latest", latestSurveyId],
    enabled: !!latestSurveyId,
    queryFn: async () => {
      const response = await fetch(`/api/surveys/${latestSurveyId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch latest survey details");
      }
      return response.json();
    },
  });

  const { data: pastSurveys = [], refetch: refetchPastSurveys } = useQuery({
    queryKey: ["my-surveys"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/surveys/my-surveys");
      if (!response.ok) {
        throw new Error("Failed to fetch surveys");
      }
      return response.json();
    },
  });

  const {
    data: topSurveys = [],
    refetch: refetchTop,
    isLoading: topLoading,
    isFetching: topFetching,
  } = useQuery({
    queryKey: ["surveys", "top10", "live"],
    queryFn: async () => {
      const response = await fetchWithSession(
        "/api/surveys/top?status=live&limit=10",
      );
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/surveys/top?status=live&limit=10, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refetch(),
      refetchTop(),
      refetchPastSurveys(),
      refetchLatestSurvey(),
    ]);
    setRefreshing(false);
  }, [refetch, refetchTop, refetchPastSurveys, refetchLatestSurvey]);

  const handleSurveyPress = (survey) => {
    router.push(`/survey/${survey.id}`);
  };

  const liveCountText = `(${surveys.length})`;
  const pastCountText = `(${formatCountCompact(pastSurveys.length)})`;

  const latestQuestionText =
    latestSurvey && latestSurvey.questions && latestSurvey.questions.length > 0
      ? latestSurvey.questions[0].text
      : null;

  const mostRecentPastSurvey = pastSurveys.length > 0 ? pastSurveys[0] : null;

  const topList = Array.isArray(topSurveys) ? topSurveys : [];
  const showTopLoading = topLoading || topFetching;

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
            fontSize: 32,
            fontWeight: "700",
            color: colors.accent,
            marginBottom: 4,
          }}
        >
          POP UP!
        </Text>
        <Text
          style={{
            fontSize: 15,
            color: colors.textSecondary,
          }}
        >
          Live surveys on current events
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 90,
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
        {/* Live Now Section */}
        <View style={{ marginBottom: 24 }}>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
            activeOpacity={0.7}
            onPress={() => router.push("/live")}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TrendingUp size={20} color={colors.accent} />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  color: colors.text,
                  marginLeft: 8,
                }}
              >
                Live Now {liveCountText}
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textMuted} />
          </TouchableOpacity>

          {surveys.length > 0 && latestSurveyId ? (
            <View
              style={{
                backgroundColor: colors.cardBackground,
                borderRadius: 20,
                padding: 18,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  marginBottom: 8,
                  fontWeight: "600",
                }}
              >
                MOST RECENT
              </Text>

              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: colors.text,
                  marginBottom: 6,
                }}
              >
                {surveys[0].title}
              </Text>

              {latestQuestionText ? (
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.textSecondary,
                    lineHeight: 20,
                    marginBottom: 12,
                  }}
                >
                  {latestQuestionText}
                </Text>
              ) : (
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.textSecondary,
                    lineHeight: 20,
                    marginBottom: 12,
                  }}
                >
                  {surveys[0].description}
                </Text>
              )}

              <TouchableOpacity
                style={{
                  backgroundColor: colors.accent,
                  borderRadius: 12,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
                activeOpacity={0.8}
                onPress={() => handleSurveyPress(surveys[0])}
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

              {surveys.length > 1 && (
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    textAlign: "center",
                    marginTop: 10,
                  }}
                >
                  Tap “Live Now” to see the other {surveys.length - 1} live
                  survey
                  {surveys.length - 1 === 1 ? "" : "s"}.
                </Text>
              )}
            </View>
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="No live surveys right now"
              subtitle="Check back soon for new surveys on breaking events"
            />
          )}
        </View>

        <View style={{ marginBottom: 24 }}>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
            activeOpacity={0.7}
            onPress={() => router.push("/top")}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <BarChart3 size={20} color={colors.accent} />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  color: colors.text,
                  marginLeft: 8,
                }}
              >
                Top 10
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              {showTopLoading ? (
                <Text style={{ fontSize: 12, color: colors.textMuted }}>
                  Loading…
                </Text>
              ) : null}
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          </TouchableOpacity>

          {showTopLoading ? (
            <Text style={{ fontSize: 13, color: colors.textMuted }}>
              Loading…
            </Text>
          ) : topList.length > 0 ? (
            topList.map((survey, index) => (
              <View key={survey.id} style={{ marginBottom: 12 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: colors.accent + "20",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "800",
                        color: colors.accent,
                      }}
                    >
                      {index + 1}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <SurveyCard
                      survey={survey}
                      onPress={handleSurveyPress}
                      interactive
                    />
                  </View>
                </View>
              </View>
            ))
          ) : (
            <EmptyState
              icon={BarChart3}
              title="No top surveys yet"
              subtitle="Once people start voting, the top 10 will show up here"
            />
          )}
        </View>

        {/* Past Surveys Section */}
        <View style={{ marginBottom: 24 }}>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
            activeOpacity={0.7}
            onPress={() => router.push("/past-surveys")}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <History size={20} color={colors.textSecondary} />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  color: colors.text,
                  marginLeft: 8,
                }}
              >
                Past Surveys {pastCountText}
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textMuted} />
          </TouchableOpacity>

          {mostRecentPastSurvey ? (
            <TouchableOpacity
              key={mostRecentPastSurvey.id}
              style={{
                backgroundColor: colors.cardBackground,
                borderRadius: 12,
                padding: 14,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
              activeOpacity={0.7}
              onPress={() => router.push("/past-surveys")}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: colors.text,
                }}
              >
                {mostRecentPastSurvey.title}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  marginTop: 4,
                }}
              >
                Tap to view all past surveys
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={{
                backgroundColor: colors.cardBackground,
                borderRadius: 12,
                padding: 14,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: colors.cardBorder,
              }}
              activeOpacity={0.7}
              onPress={() => router.push("/past-surveys")}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: colors.text,
                }}
              >
                No past surveys yet
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  marginTop: 4,
                }}
              >
                Take a live survey and it will show up here.
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

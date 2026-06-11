import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, BarChart3 } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import { fetchWithSession } from "@/utils/session";
import SurveyCard from "@/components/SurveyCard";
import EmptyState from "@/components/EmptyState";

export default function TopScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();

  const {
    data: topSurveys = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ["surveys", "top10", "live", "screen"],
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

  const list = Array.isArray(topSurveys) ? topSurveys : [];
  const showLoading = isLoading || isFetching;

  const handleSurveyPress = (survey) => {
    router.push(`/survey/${survey.id}`);
  };

  const errorText = error ? "Could not load Top 10 surveys." : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          backgroundColor: colors.background,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.7}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingVertical: 6,
            paddingHorizontal: 10,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <ChevronLeft size={18} color={colors.text} />
          <Text style={{ color: colors.text, fontWeight: "700" }}>Back</Text>
        </TouchableOpacity>

        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 20, fontWeight: "800", color: colors.text }}>
            Top 10
          </Text>
          <Text style={{ fontSize: 12, color: colors.textMuted }}>
            Most voted live surveys
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {errorText ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => refetch()}
            style={{
              backgroundColor: "#FEF2F2",
              borderColor: "#FCA5A5",
              borderWidth: 1,
              padding: 14,
              borderRadius: 16,
              marginBottom: 16,
            }}
          >
            <Text style={{ color: "#991B1B", fontWeight: "700" }}>
              {errorText}
            </Text>
            <Text style={{ color: "#991B1B", marginTop: 6 }}>
              Tap to try again.
            </Text>
          </TouchableOpacity>
        ) : null}

        {showLoading ? (
          <Text style={{ fontSize: 13, color: colors.textMuted }}>
            Loading…
          </Text>
        ) : list.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No top surveys yet"
            subtitle="Once people start voting, the top 10 will show up here"
          />
        ) : (
          list.map((survey, index) => (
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
        )}
      </ScrollView>
    </View>
  );
}

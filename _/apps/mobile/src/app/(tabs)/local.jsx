import React, { useCallback, useState } from "react";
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
import { MapPin, ArrowRight } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";
import EmptyState from "@/components/EmptyState";
import SurveyCard from "@/components/SurveyCard";

export default function LocalNewsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: localSurveys = [],
    refetch,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["surveys", "local", "live"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/surveys/local");
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/surveys/local, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleSurveyPress = (survey) => {
    router.push(`/survey/${survey.id}`);
  };

  const hasSurveys = Array.isArray(localSurveys) && localSurveys.length > 0;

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
          Local News
        </Text>
        <Text style={{ fontSize: 15, color: colors.textSecondary }}>
          Surveys about your city and state.
        </Text>
      </View>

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
        {/* Prompt to set location */}
        <View
          style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.cardBorder,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MapPin size={18} color={colors.accent} />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 14,
                fontWeight: "800",
                color: colors.text,
              }}
            >
              Set your location
            </Text>
          </View>
          <View style={{ height: 8 }} />
          <Text
            style={{ fontSize: 12, lineHeight: 16, color: colors.textMuted }}
          >
            Local surveys only show up after you set your profile location.
          </Text>
          <View style={{ height: 12 }} />
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/(tabs)/profile")}
            style={{
              backgroundColor: colors.accent,
              borderRadius: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: "white", fontSize: 14, fontWeight: "900" }}>
              Go to Profile
            </Text>
            <ArrowRight size={18} color="white" />
          </TouchableOpacity>
        </View>

        {hasSurveys ? (
          localSurveys.map((s) => (
            <SurveyCard key={s.id} survey={s} onPress={handleSurveyPress} />
          ))
        ) : (
          <EmptyState
            icon={MapPin}
            title={isLoading ? "Loading…" : "No local surveys yet"}
            subtitle={
              error
                ? "We couldn’t load local surveys. Pull to refresh."
                : "Once we post surveys for your area, they’ll show up here."
            }
          />
        )}
      </ScrollView>
    </View>
  );
}

import React, { useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/hooks/useTheme";
import { fetchWithSession } from "@/utils/session";
import SurveyCard from "@/components/SurveyCard";
import EmptyState from "@/components/EmptyState";

export default function TopicScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();
  const params = useLocalSearchParams();

  const idRaw = params?.id;
  const id = Array.isArray(idRaw) ? idRaw[0] : idRaw;

  const {
    data: payload,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ["topic", id, "surveys"],
    queryFn: async () => {
      const res = await fetchWithSession(`/api/topics/${id}/surveys`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(
          `When fetching /api/topics/${id}/surveys, the response was [${res.status}] ${res.statusText}: ${text}`,
        );
      }
      return res.json();
    },
    enabled: !!id,
  });

  const topicName =
    typeof payload?.topic?.name === "string" ? payload.topic.name : "Topic";
  const surveys = Array.isArray(payload?.surveys) ? payload.surveys : [];

  const showLoading = isLoading || isFetching;
  const errorText = error ? "Could not load this topic." : null;

  const onPressSurvey = useCallback(
    (survey) => {
      if (!survey?.id) return;
      router.push(`/survey/${survey.id}`);
    },
    [router],
  );

  const back = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.push("/(tabs)/discover");
  }, [router]);

  const content = showLoading ? (
    <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Loading…</Text>
  ) : surveys.length === 0 ? (
    <EmptyState
      title="No live surveys in this topic"
      subtitle="If you already voted on them, they won’t show up here."
    />
  ) : (
    surveys.map((s) => (
      <SurveyCard key={s.id} survey={s} onPress={onPressSurvey} />
    ))
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 16,
          paddingBottom: 12,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          backgroundColor: colors.background,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity
            onPress={back}
            activeOpacity={0.7}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.cardBackground,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <ChevronLeft size={20} color={colors.text} />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 22,
                fontWeight: "700",
                color: colors.text,
                textTransform: "capitalize",
              }}
              numberOfLines={1}
            >
              {topicName}
            </Text>
            <Text
              style={{
                marginTop: 2,
                fontSize: 14,
                color: colors.textSecondary,
              }}
              numberOfLines={1}
            >
              Live surveys in this topic
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => refetch()}
            activeOpacity={0.7}
            style={{
              paddingHorizontal: 12,
              height: 40,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.cardBackground,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              Refresh
            </Text>
          </TouchableOpacity>
        </View>

        {errorText ? (
          <View
            style={{
              marginTop: 12,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#FCA5A5",
              backgroundColor: "#FEF2F2",
              padding: 12,
            }}
          >
            <Text style={{ color: "#991B1B", fontSize: 14 }}>{errorText}</Text>
          </View>
        ) : null}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: insets.bottom + 90,
        }}
        showsVerticalScrollIndicator={false}
      >
        {content}
      </ScrollView>
    </View>
  );
}

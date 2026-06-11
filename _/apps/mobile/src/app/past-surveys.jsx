import React, { useMemo, useState } from "react";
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
import {
  ArrowLeft,
  CalendarDays,
  Filter,
  Flag,
  MapPin,
} from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";
import EmptyState from "@/components/EmptyState";

function monthKey(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return d.toLocaleString("en-US", { month: "long", year: "numeric" });
}

function formatShortDate(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function groupBy(arr, getKey) {
  const map = new Map();
  arr.forEach((item) => {
    const key = getKey(item) || "Unknown";
    const existing = map.get(key) || [];
    existing.push(item);
    map.set(key, existing);
  });
  return map;
}

export default function PastSurveysScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();

  const [refreshing, setRefreshing] = useState(false);
  const [mode, setMode] = useState("date"); // 'date' | 'characteristic'
  const [characteristic, setCharacteristic] = useState("region"); // 'region' | 'political' | 'age'

  const {
    data: surveys = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["my-surveys", "all"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/surveys/my-surveys");
      if (!response.ok) {
        throw new Error("Failed to fetch past surveys");
      }
      return response.json();
    },
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const sorted = useMemo(() => {
    const copy = [...surveys];
    copy.sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return db - da;
    });
    return copy;
  }, [surveys]);

  const grouped = useMemo(() => {
    if (mode === "date") {
      return groupBy(sorted, (s) => monthKey(s.createdAt));
    }

    if (characteristic === "political") {
      return groupBy(sorted, (s) => s.demographicSummary?.topPolitical?.label);
    }

    if (characteristic === "age") {
      return groupBy(sorted, (s) => s.demographicSummary?.topAge?.label);
    }

    return groupBy(sorted, (s) => s.demographicSummary?.topRegion?.label);
  }, [sorted, mode, characteristic]);

  const groupEntries = useMemo(() => {
    const entries = Array.from(grouped.entries());

    // Date groups: keep in month order by actual date (rough heuristic: use first survey)
    if (mode === "date") {
      entries.sort((a, b) => {
        const aFirst = a[1][0]?.createdAt;
        const bFirst = b[1][0]?.createdAt;
        return new Date(bFirst).getTime() - new Date(aFirst).getTime();
      });
      return entries;
    }

    // Characteristic groups: sort by group size desc
    entries.sort((a, b) => b[1].length - a[1].length);
    return entries;
  }, [grouped, mode]);

  const Chip = ({ active, label, onPress }) => {
    return (
      <TouchableOpacity
        style={{
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 999,
          backgroundColor: active ? colors.accent : colors.cardBackground,
          borderWidth: 1,
          borderColor: active ? colors.accent : colors.borderLight,
        }}
        activeOpacity={0.7}
        onPress={onPress}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: "600",
            color: active ? "white" : colors.text,
          }}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const CharacteristicIcon = ({ type }) => {
    if (type === "political")
      return <Flag size={14} color={colors.textMuted} />;
    if (type === "age")
      return <CalendarDays size={14} color={colors.textMuted} />;
    return <MapPin size={14} color={colors.textMuted} />;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 14,
          backgroundColor: colors.background,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <TouchableOpacity
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: colors.border,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 12,
            }}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <ArrowLeft size={18} color={colors.text} />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text
              style={{ fontSize: 20, fontWeight: "800", color: colors.text }}
            >
              Past Surveys
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.textSecondary,
                marginTop: 2,
              }}
            >
              Your completed surveys
            </Text>
          </View>
        </View>

        {/* Controls */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <Chip
            active={mode === "date"}
            label="By date"
            onPress={() => setMode("date")}
          />
          <Chip
            active={mode === "characteristic"}
            label="By characteristic"
            onPress={() => setMode("characteristic")}
          />

          {mode === "characteristic" && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  marginLeft: 4,
                }}
              >
                <Filter size={14} color={colors.textMuted} />
                <Text style={{ fontSize: 12, color: colors.textMuted }}>
                  Group:
                </Text>
              </View>
              <Chip
                active={characteristic === "region"}
                label="Region"
                onPress={() => setCharacteristic("region")}
              />
              <Chip
                active={characteristic === "political"}
                label="Political"
                onPress={() => setCharacteristic("political")}
              />
              <Chip
                active={characteristic === "age"}
                label="Age"
                onPress={() => setCharacteristic("age")}
              />
            </View>
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 18,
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
            Loading...
          </Text>
        ) : sorted.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No past surveys yet"
            subtitle="Once you take a survey, it will appear here"
          />
        ) : (
          groupEntries.map(([groupName, groupSurveys]) => (
            <View key={groupName} style={{ marginBottom: 22 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                {mode === "characteristic" ? (
                  <CharacteristicIcon type={characteristic} />
                ) : (
                  <CalendarDays size={14} color={colors.textMuted} />
                )}
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    color: colors.text,
                    marginLeft: 6,
                  }}
                >
                  {groupName} ({groupSurveys.length})
                </Text>
              </View>

              {groupSurveys.map((survey) => (
                <TouchableOpacity
                  key={survey.id}
                  style={{
                    backgroundColor: colors.cardBackground,
                    borderRadius: 16,
                    padding: 16,
                    marginBottom: 12,
                    borderWidth: 1,
                    borderColor: colors.cardBorder,
                  }}
                  activeOpacity={0.7}
                  onPress={() => router.push(`/results/${survey.id}`)}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "700",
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

                  <View
                    style={{
                      marginTop: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text style={{ fontSize: 12, color: colors.textMuted }}>
                      {formatShortDate(survey.createdAt)}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.textMuted }}>
                      {survey.participantCount || 0}{" "}
                      {survey.participantCount === 1 ? "response" : "responses"}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

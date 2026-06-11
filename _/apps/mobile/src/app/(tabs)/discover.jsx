import React, { useState, useCallback } from "react";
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
import { TrendingUp, Flame } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import EmptyState from "@/components/EmptyState";
import { useQuery } from "@tanstack/react-query";

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch trending topics
  const { data: topics = [], refetch: refetchTopics } = useQuery({
    queryKey: ["topics", "trending"],
    queryFn: async () => {
      const response = await fetch("/api/topics/trending");
      if (!response.ok) {
        throw new Error("Failed to fetch topics");
      }
      return response.json();
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetchTopics();
    } finally {
      setRefreshing(false);
    }
  }, [refetchTopics]);

  const handleTopicPress = (topic) => {
    router.push(`/topic/${topic.id}`);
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
          Discover
        </Text>
        <Text
          style={{
            fontSize: 15,
            color: colors.textSecondary,
          }}
        >
          Trending topics and conversations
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
        {/* Trending Section */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Flame size={20} color={colors.accent} />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: colors.text,
                marginLeft: 8,
              }}
            >
              Trending Now
            </Text>
          </View>

          {topics.length > 0 ? (
            topics.map((topic, index) => (
              <TouchableOpacity
                key={topic.id}
                style={{
                  backgroundColor: colors.cardBackground,
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  flexDirection: "row",
                  alignItems: "center",
                }}
                activeOpacity={0.7}
                onPress={() => handleTopicPress(topic)}
              >
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: colors.accent + "20",
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: 12,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "700",
                      color: colors.accent,
                    }}
                  >
                    {index + 1}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: colors.text,
                      marginBottom: 2,
                    }}
                  >
                    {topic.name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.textMuted,
                    }}
                  >
                    {topic.surveyCount} surveys
                  </Text>
                </View>
                <TrendingUp size={20} color={colors.accent} />
              </TouchableOpacity>
            ))
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No trending topics yet"
              subtitle="Check back soon to see what's popular"
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

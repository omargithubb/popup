import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
  Animated,
  PanResponder,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft, TrendingUp, MessageSquare } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import SurveyCard from "@/components/SurveyCard";
import EmptyState from "@/components/EmptyState";
import { useQuery } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";

export default function LiveSurveysScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, colorScheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: surveys = [],
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ["surveys", "live"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/surveys?status=live");
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `When fetching /api/surveys?status=live, the response was [${response.status}] ${response.statusText}: ${text}`,
        );
      }
      return response.json();
    },
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const [deck, setDeck] = useState([]);
  const [later, setLater] = useState([]);

  const didManualRefreshRef = useRef(false);
  const hasInitializedDeckRef = useRef(false);

  React.useEffect(() => {
    const next = Array.isArray(surveys) ? surveys : [];

    if (!hasInitializedDeckRef.current) {
      setDeck(next);
      setLater([]);
      hasInitializedDeckRef.current = true;
      didManualRefreshRef.current = false;
      return;
    }

    if (didManualRefreshRef.current) {
      setDeck(next);
      setLater([]);
      didManualRefreshRef.current = false;
      return;
    }

  }, [surveys]);

  const currentSurvey = deck.length > 0 ? deck[0] : null;
  const totalRemaining = deck.length;

  const screen = Dimensions.get("window");
  const swipeThreshold = Math.min(140, Math.floor(screen.width * 0.25));

  const translateX = useMemo(() => new Animated.Value(0), [currentSurvey?.id]);

  const takeOpacity = useMemo(() => {
    return translateX.interpolate({
      inputRange: [0, swipeThreshold],
      outputRange: [0, 1],
      extrapolate: "clamp",
    });
  }, [translateX, swipeThreshold]);

  const laterOpacity = useMemo(() => {
    return translateX.interpolate({
      inputRange: [-swipeThreshold, 0],
      outputRange: [1, 0],
      extrapolate: "clamp",
    });
  }, [translateX, swipeThreshold]);

  const rotate = useMemo(() => {
    return translateX.interpolate({
      inputRange: [-screen.width, 0, screen.width],
      outputRange: ["-10deg", "0deg", "10deg"],
      extrapolate: "clamp",
    });
  }, [translateX, screen.width]);

  const isAnimatingRef = useRef(false);

  const swipeOut = React.useCallback(
    (direction) => {
      if (!currentSurvey) {
        return;
      }

      if (isAnimatingRef.current) {
        return;
      }
      isAnimatingRef.current = true;

      const toValue =
        direction === "right" ? screen.width + 40 : -screen.width - 40;

      Animated.timing(translateX, {
        toValue,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        const swiped = currentSurvey;

        translateX.stopAnimation();
        translateX.setValue(0);

        if (direction === "left") {
          setLater((prev) => [...prev, swiped]);
          setDeck((prev) => prev.slice(1));
          isAnimatingRef.current = false;
          return;
        }

        setDeck((prev) => prev.slice(1));
        isAnimatingRef.current = false;
        router.push(`/survey/${swiped.id}`);
      });
    },
    [currentSurvey, router, screen.width, translateX],
  );

  const panResponder = useMemo(() => {
    return PanResponder.create({
      onStartShouldSetPanResponderCapture: () => false,

      onMoveShouldSetPanResponderCapture: (_, gesture) => {
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        return dx > 6 && dx > dy * 1.2;
      },
      onMoveShouldSetPanResponder: (_, gesture) => {
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        return dx > 6 && dx > dy * 1.2;
      },

      onPanResponderTerminationRequest: (_, gesture) => {
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        const isHorizontal = dx > 6 && dx > dy * 1.2;
        return !isHorizontal; 
      },

      onPanResponderMove: Animated.event([null, { dx: translateX }], {
        useNativeDriver: true,
      }),
      onPanResponderRelease: (_, gesture) => {
        const fastRight = gesture.vx > 0.6;
        const fastLeft = gesture.vx < -0.6;

        if (gesture.dx > swipeThreshold || fastRight) {
          swipeOut("right");
          return;
        }

        if (gesture.dx < -swipeThreshold || fastLeft) {
          swipeOut("left");
          return;
        }

        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          friction: 7,
          tension: 90,
        }).start();
      },

      onPanResponderTerminate: (_, gesture) => {
        if (!gesture) {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            friction: 7,
            tension: 90,
          }).start();
          return;
        }

        const fastRight = gesture.vx > 0.6;
        const fastLeft = gesture.vx < -0.6;

        if (gesture.dx > swipeThreshold || fastRight) {
          swipeOut("right");
          return;
        }

        if (gesture.dx < -swipeThreshold || fastLeft) {
          swipeOut("left");
          return;
        }

        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          friction: 7,
          tension: 90,
        }).start();
      },
    });
  }, [swipeOut, swipeThreshold, translateX]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    didManualRefreshRef.current = true;
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handleReviewSkipped = () => {
    if (later.length === 0) {
      return;
    }
    setDeck(later);
    setLater([]);
  };

  const headerSubtitle = "Swipe right to take now • Swipe left to do it later";

  const emptyTitle =
    later.length > 0 ? "That’s all for now" : "No live surveys right now";
  const emptySubtitle =
    later.length > 0
      ? "You’ve gone through the live deck. You can review your skipped surveys any time."
      : "Check back soon for new surveys on breaking events";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: colors.background,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <TouchableOpacity
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
            }}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <ArrowLeft size={18} color={colors.text} />
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TrendingUp size={18} color={colors.accent} />
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "700",
                  color: colors.text,
                  marginLeft: 8,
                }}
              >
                Live Now ({surveys.length})
              </Text>
            </View>
            <Text
              style={{
                fontSize: 13,
                color: colors.textSecondary,
                marginTop: 2,
              }}
            >
              {headerSubtitle}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        scrollEnabled
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 24,
          minHeight: screen.height * 0.6,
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
        {currentSurvey ? (
          <View>
            <View style={{ height: 360, justifyContent: "center" }}>
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: 18,
                  left: 18,
                  right: 18,
                  zIndex: 2,
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Animated.View
                  style={{
                    opacity: laterOpacity,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor: "#111827",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "900", fontSize: 12 }}
                  >
                    LATER
                  </Text>
                </Animated.View>

                <Animated.View
                  style={{
                    opacity: takeOpacity,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor: "#10B981",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "900", fontSize: 12 }}
                  >
                    TAKE NOW
                  </Text>
                </Animated.View>
              </View>

              <Animated.View
                key={currentSurvey.id}
                {...panResponder.panHandlers}
                style={{
                  transform: [{ translateX }, { rotate }],
                }}
              >
                <SurveyCard survey={currentSurvey} interactive={false} />
              </Animated.View>
            </View>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 2,
                marginBottom: 8,
              }}
            >
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                {totalRemaining} left in deck
              </Text>
              {later.length > 0 ? (
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  {later.length} saved for later
                </Text>
              ) : null}
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.borderLight,
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: "center",
                }}
                activeOpacity={0.85}
                onPress={() => swipeOut("left")}
                disabled={!currentSurvey}
              >
                <Text style={{ color: colors.text, fontWeight: "800" }}>
                  Later
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: colors.accent,
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: "center",
                }}
                activeOpacity={0.85}
                onPress={() => swipeOut("right")}
                disabled={!currentSurvey}
              >
                <Text style={{ color: "white", fontWeight: "800" }}>
                  Take now
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View>
            <EmptyState
              icon={MessageSquare}
              title={emptyTitle}
              subtitle={emptySubtitle}
            />

            {later.length > 0 ? (
              <TouchableOpacity
                style={{
                  marginTop: 16,
                  backgroundColor: colors.accent,
                  borderRadius: 14,
                  paddingVertical: 14,
                  alignItems: "center",
                }}
                activeOpacity={0.85}
                onPress={handleReviewSkipped}
              >
                <Text style={{ color: "white", fontWeight: "800" }}>
                  Review skipped ({later.length})
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}

        {isLoading ? (
          <Text
            style={{ marginTop: 10, color: colors.textMuted, fontSize: 12 }}
          >
            Loading…
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

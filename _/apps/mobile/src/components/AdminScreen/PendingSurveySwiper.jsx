import React, { useMemo, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Animated,
  PanResponder,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react-native";
import { useUpdateSurveyStatus } from "@/hooks/useUpdateSurveyStatus";
import { SurveyReviewModal } from "./SurveyReviewModal";
import { RejectionReasonModal } from "./RejectionReasonModal";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function pepperText(score) {
  const s = clamp(Number(score) || 0, 1, 5);
  return "🌶".repeat(s);
}

async function fetchSurveyDetails(id) {
  const response = await fetch(`/api/surveys/${id}`);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `When fetching /api/surveys/${id}, the response was [${response.status}] ${response.statusText}: ${text}`,
    );
  }
  return response.json();
}

function extractMaxSpice(questions) {
  const safe = Array.isArray(questions) ? questions : [];
  let max = null;
  safe.forEach((q) => {
    const n = Number(q?.spicyScore);
    if (!Number.isFinite(n)) return;
    if (max === null || n > max) max = n;
  });
  return max;
}

export function PendingSurveySwiper({ surveys, isLoading, colors, insets }) {
  const [index, setIndex] = useState(0);
  const current = surveys?.[index] || null;

  const [showReview, setShowReview] = useState(false);
  const [showRejectionReason, setShowRejectionReason] = useState(false);

  const updateStatus = useUpdateSurveyStatus();

  const detailsQuery = useQuery({
    queryKey: ["survey", current?.id],
    enabled: !!current?.id,
    queryFn: () => fetchSurveyDetails(current.id),
  });

  const pan = useRef(new Animated.ValueXY()).current;

  const resetPan = useCallback(() => {
    Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
  }, [pan]);

  const advance = useCallback(() => {
    setIndex((i) => i + 1);
    pan.setValue({ x: 0, y: 0 });
  }, [pan]);

  const handleAction = useCallback(
    async (action, reason) => {
      if (!current?.id) return;
      try {
        await updateStatus.mutateAsync({ id: current.id, action, reason });
        setShowReview(false);
        setShowRejectionReason(false);
        advance();
      } catch (e) {
        console.error(e);
        Alert.alert("Error", "Could not update this survey. Try again.");
        resetPan();
      }
    },
    [current?.id, updateStatus, advance, resetPan],
  );

  const initiateReject = useCallback(() => {
    setShowReview(false);       // close review modal if open
    setShowRejectionReason(true);
  }, []);

  const handleRejectWithReason = useCallback(
    (reason) => {
      handleAction("reject", reason);
    },
    [handleAction],
  );

  const handleApproveFromReview = useCallback(() => {
    handleAction("approve");
  }, [handleAction]);

  const panResponder = useMemo(() => {
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => {
        const dx = Math.abs(gesture.dx);
        const dy = Math.abs(gesture.dy);
        return dx > 8 && dx > dy;
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        const threshold = 120;
        if (gesture.dx > threshold) {
          Animated.timing(pan, {
            toValue: { x: 500, y: gesture.dy },
            duration: 160,
            useNativeDriver: true,
          }).start(() => handleAction("approve"));
          return;
        }
        if (gesture.dx < -threshold) {
          Animated.timing(pan, {
            toValue: { x: -500, y: gesture.dy },
            duration: 160,
            useNativeDriver: true,
          }).start(() => initiateReject());
          return;
        }
        resetPan();
      },
    });
  }, [pan, handleAction, initiateReject, resetPan]);

  const rotate = pan.x.interpolate({
    inputRange: [-200, 0, 200],
    outputRange: ["-6deg", "0deg", "6deg"],
    extrapolate: "clamp",
  });

  if (isLoading) {
    return <Text style={{ color: colors.textSecondary }}>Loading…</Text>;
  }

  if (!surveys || surveys.length === 0 || !current) {
    return (
      <View style={{ paddingHorizontal: 20, paddingTop: 24 }}>
        <Text style={{ color: colors.textSecondary }}>No pending surveys.</Text>
        <Text style={{ color: colors.textMuted, marginTop: 8, lineHeight: 18 }}>
          New AI surveys will show up here automatically as they get generated.
        </Text>
      </View>
    );
  }

  const details = detailsQuery.data;
  const maxSpice = extractMaxSpice(details?.questions);
  const spiceLabel = maxSpice ? pepperText(maxSpice) : "";
  const sources = Array.isArray(details?.sourceLinks) ? details.sourceLinks : [];
  const previewQuestions = Array.isArray(details?.questions)
    ? details.questions.slice(0, 4)
    : [];

  const actionDisabled = updateStatus.isPending;

  return (
    <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 24 }}>
      <View style={{ marginBottom: 12, flexDirection: "row", gap: 8 }}>
        <Text style={{ color: colors.textSecondary }}>
          Pending {index + 1} / {surveys.length}
        </Text>
        {!!spiceLabel && <Text style={{ color: colors.text }}>{spiceLabel}</Text>}
      </View>

      <Animated.View
        {...panResponder.panHandlers}
        style={{
          transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }],
        }}
      >
        <View
          style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 18,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.cardBorder,
            shadowColor: "#000",
            shadowOpacity: 0.08,
            shadowRadius: 14,
            shadowOffset: { width: 0, height: 6 },
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "800",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            {current.title}
          </Text>
          <Text
            style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 20 }}
          >
            {current.description}
          </Text>

          {/*Quick preview (up to 4 questions)*/}
          <View style={{ marginTop: 14 }}>
            <Text
              style={{ color: colors.text, fontWeight: "700", marginBottom: 6 }}
            >
              Quick preview
            </Text>

            {detailsQuery.isLoading ? (
              <ActivityIndicator />
            ) : detailsQuery.error ? (
              <Text style={{ color: colors.textSecondary }}>
                Could not load details.
              </Text>
            ) : (
              <View style={{ gap: 10 }}>
                {previewQuestions.map((q) => {
                  const isAwareness = q?.questionType === "awareness";
                  return (
                    <View
                      key={q.id}
                      style={{
                        borderWidth: 1,
                        borderColor: colors.borderLight,
                        borderRadius: 12,
                        padding: 12,
                        backgroundColor: colors.background,
                      }}
                    >
                      <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                        {isAwareness ? "Awareness gate" : "Question"}
                      </Text>
                      <Text
                        style={{
                          color: colors.text,
                          fontWeight: "700",
                          marginTop: 4,
                        }}
                      >
                        {q.text}
                      </Text>
                      <Text style={{ color: colors.textSecondary, marginTop: 6 }}>
                        {(q.options || []).join(" • ")}
                      </Text>
                    </View>
                  );
                })}

                {sources.length > 0 && (
                  <View
                    style={{
                      borderWidth: 1,
                      borderColor: colors.borderLight,
                      borderRadius: 12,
                      padding: 12,
                      backgroundColor: colors.background,
                    }}
                  >
                    <Text style={{ color: colors.text, fontWeight: "700" }}>
                      Sources
                    </Text>
                    <View style={{ marginTop: 8, gap: 8 }}>
                      {sources.slice(0, 3).map((s, idx) => {
                        const link = typeof s?.link === "string" ? s.link : "";
                        const title = typeof s?.title === "string" ? s.title : "";
                        return (
                          <TouchableOpacity
                            key={`${link}_${idx}`}
                            activeOpacity={0.8}
                            onPress={() => {
                              if (!link) return;
                              Linking.openURL(link).catch(() =>
                                Alert.alert("Could not open link"),
                              );
                            }}
                          >
                            <Text
                              style={{ color: colors.accent }}
                              numberOfLines={2}
                            >
                              {title || link}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setShowReview(true)}
            activeOpacity={0.85}
            style={{
              marginTop: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              paddingVertical: 11,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.accent,
              backgroundColor: colors.accent + "12",
            }}
          >
            <ClipboardList size={16} color={colors.accent} />
            <Text style={{ color: colors.accent, fontWeight: "800", fontSize: 14 }}>
              Review in full
            </Text>
          </TouchableOpacity>

          {/*Approve/reject buttons*/}
          <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.borderLight,
                alignItems: "center",
              }}
              activeOpacity={0.8}
              disabled={actionDisabled}
              onPress={initiateReject}
            >
              <Text style={{ color: colors.text, fontWeight: "800" }}>Reject</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: colors.accent,
                alignItems: "center",
              }}
              activeOpacity={0.8}
              disabled={actionDisabled}
              onPress={() => handleAction("approve")}
            >
              <Text style={{ color: "white", fontWeight: "800" }}>Approve</Text>
            </TouchableOpacity>
          </View>

          <Text
            style={{
              color: colors.textMuted,
              fontSize: 12,
              marginTop: 12,
              textAlign: "center",
            }}
          >
            Swipe right to approve • Swipe left to reject
          </Text>
        </View>
      </Animated.View>

      {/*Full review modal*/}
      <SurveyReviewModal
        visible={showReview}
        onClose={() => setShowReview(false)}
        onApprove={handleApproveFromReview}
        onReject={initiateReject}
        survey={current}
        details={details}
        detailsLoading={detailsQuery.isLoading}
        detailsError={detailsQuery.error}
        isUpdating={updateStatus.isPending}
        colors={colors}
        insets={insets}
      />

      {/*Rejection reason modal*/}
      <RejectionReasonModal
        visible={showRejectionReason}
        onClose={() => setShowRejectionReason(false)}
        onConfirm={handleRejectWithReason}
        isUpdating={updateStatus.isPending}
        colors={colors}
        insets={insets}
      />
    </View>
  );
}
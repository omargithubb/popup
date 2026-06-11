import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, CheckCircle } from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";
import * as Linking from "expo-linking";

function spiceLabel(score) {
  const safe = Number.isFinite(Number(score)) ? Number(score) : 3;
  const clamped = Math.min(Math.max(safe, 1), 5);
  return "🌶".repeat(clamped);
}

function isNo(answer) {
  const s = typeof answer === "string" ? answer.trim().toLowerCase() : "";
  return s === "no";
}

export default function SurveyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors, colorScheme } = useTheme();
  const queryClient = useQueryClient();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState({});

  // Fetch survey details
  const { data: survey, isLoading } = useQuery({
    queryKey: ["survey", id],
    enabled: !!id,
    queryFn: async () => {
      const response = await fetch(`/api/surveys/${id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch survey");
      }
      return response.json();
    },
  });

  // Submit survey mutation
  const submitMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithSession(`/api/surveys/${id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to submit survey");
      }
      return response.json();
    },
    onSuccess: async () => {
      // Refresh lists so the survey disappears from Live Now after answering.
      queryClient.invalidateQueries(["surveys"]);
      queryClient.invalidateQueries(["surveys", "live"]);
      queryClient.invalidateQueries(["my-surveys"]);

      // Ensure results are fresh (σ badge updates immediately)
      try {
        await queryClient.invalidateQueries(["survey-results", id]);
      } catch (e) {
        console.error(e);
      }

      // Navigate straight to results so the user sees σ right away.
      router.replace(`/results/${id}`);
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to submit your response");
      console.error(error);
    },
  });

  const { data: presence } = useQuery({
    queryKey: ["survey-presence", id],
    enabled: !!id,
    queryFn: async () => {
      const response = await fetchWithSession(`/api/surveys/${id}/presence`);
      if (!response.ok) {
        throw new Error("Failed to fetch presence");
      }
      return response.json();
    },
    refetchInterval: 5000,
  });

  useEffect(() => {
    let timer = null;

    const ping = async () => {
      try {
        await fetchWithSession(`/api/surveys/${id}/presence`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ page: "survey" }),
        });
      } catch (e) {
        console.error(e);
      }
    };

    if (id) {
      ping();
      timer = setInterval(ping, 10000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [id]);

  const handleAnswer = (questionId, answer) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleNext = () => {
    if (!survey) return;

    const currentQuestion = survey.questions[currentQuestionIndex];
    if (!responses[currentQuestion.id]) {
      Alert.alert("Required", "Please select an answer to continue");
      return;
    }

    if (currentQuestionIndex < survey.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    const answersArray = Object.entries(responses).map(
      ([questionId, answer]) => ({
        questionId: parseInt(questionId),
        answer,
      }),
    );

    submitMutation.mutate({ responses: answersArray });
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: colors.text }}>Loading survey...</Text>
      </View>
    );
  }

  if (!survey) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: colors.text }}>Survey not found</Text>
      </View>
    );
  }

  const currentQuestion = survey.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / survey.questions.length) * 100;

  const currentViewersCount = presence?.currentViewers?.survey;
  const currentViewersText = Number.isFinite(currentViewersCount)
    ? String(currentViewersCount)
    : "0";

  const spicyText = spiceLabel(currentQuestion?.spicyScore);

  const isAwareness = currentQuestion?.questionType === "awareness";
  const selectedAnswer = responses[currentQuestion.id];
  const blockedByNo = isAwareness && isNo(selectedAnswer);

  const sourceLinks = Array.isArray(survey?.sourceLinks)
    ? survey.sourceLinks
    : [];

  const isFromQuestionBank = Boolean(survey?.isFromQuestionBank);

  const storySummary = (() => {
    const d =
      typeof survey?.description === "string" ? survey.description.trim() : "";
    if (d) return d;

    const first = sourceLinks[0];
    const sn = typeof first?.snippet === "string" ? first.snippet.trim() : "";
    return sn;
  })();

  const primarySourceLink = (() => {
    const first = sourceLinks[0];
    const link = typeof first?.link === "string" ? first.link.trim() : "";
    return link;
  })();

  const handleOpenPrimarySource = async () => {
    if (!primarySourceLink) return;
    try {
      await Linking.openURL(primarySourceLink);
    } catch (e) {
      console.error(e);
    }
  };

  const articleHeadlineTitle = (() => {
    const first = sourceLinks[0];
    const t = typeof first?.title === "string" ? first.title.trim() : "";
    if (t) return t;

    const dl =
      typeof first?.displayLink === "string" ? first.displayLink.trim() : "";
    return dl;
  })();

  const showStoryContext =
    !isFromQuestionBank &&
    Boolean(articleHeadlineTitle || storySummary || primarySourceLink);

  const nextButtonDisabled =
    !responses[currentQuestion.id] || submitMutation.isPending;

  const nextButtonLabel = blockedByNo
    ? "Come back later"
    : currentQuestionIndex < survey.questions.length - 1
      ? "Next Question"
      : submitMutation.isPending
        ? "Submitting..."
        : "Submit Survey";

  const handleBottomPress = () => {
    if (blockedByNo) {
      router.back();
      return;
    }
    handleNext();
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
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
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
            }}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <ArrowLeft size={18} color={colors.text} />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 14,
              color: colors.textSecondary,
            }}
          >
            Question {currentQuestionIndex + 1} of {survey.questions.length}
          </Text>
        </View>

        {/* Progress Bar */}
        <View
          style={{
            height: 6,
            backgroundColor: colors.borderLight,
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${progress}%`,
              backgroundColor: colors.accent,
            }}
          />
        </View>

        {/* spicy score + live viewers row */}
        <View
          style={{
            marginTop: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 12, color: colors.textMuted }}>
            Trending: {spicyText}
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: colors.textMuted,
            }}
          >
            {currentViewersText}{" "}
            {currentViewersText === "1" ? "person" : "people"} taking this right
            now
          </Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 32,
          paddingBottom: insets.bottom + 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {showStoryContext ? (
          <View
            style={{
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              borderRadius: 16,
              padding: 14,
              marginBottom: 16,
            }}
          >
            <Text
              style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}
            >
              Story context
            </Text>

            {articleHeadlineTitle ? (
              <View style={{ marginTop: 10 }}>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                  Headline
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    color: colors.text,
                    fontSize: 13,
                    fontWeight: "800",
                    lineHeight: 18,
                  }}
                  numberOfLines={3}
                >
                  {articleHeadlineTitle}
                </Text>
              </View>
            ) : null}

            {storySummary ? (
              <View style={{ marginTop: 10 }}>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                  Summary
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    color: colors.textSecondary,
                    fontSize: 12,
                    lineHeight: 16,
                  }}
                >
                  {storySummary}
                </Text>
              </View>
            ) : null}

            {primarySourceLink ? (
              <TouchableOpacity
                onPress={handleOpenPrimarySource}
                activeOpacity={0.8}
                style={{
                  marginTop: 12,
                  alignSelf: "flex-start",
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: colors.background,
                  borderWidth: 1,
                  borderColor: colors.borderLight,
                }}
              >
                <Text
                  style={{
                    color: colors.accent,
                    fontSize: 12,
                    fontWeight: "800",
                  }}
                >
                  Open source
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {isAwareness ? (
          <View
            style={{
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              borderRadius: 16,
              padding: 14,
              marginBottom: 16,
            }}
          >
            <Text
              style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}
            >
              Awareness check
            </Text>
            <Text
              style={{
                marginTop: 6,
                color: colors.textMuted,
                fontSize: 12,
                lineHeight: 16,
              }}
            >
              If you haven’t heard about this story yet, read the summary above
              (or open the source) first.
            </Text>
          </View>
        ) : null}

        <Text
          style={{
            fontSize: 24,
            fontWeight: "700",
            color: colors.text,
            marginBottom: 32,
            lineHeight: 32,
          }}
        >
          {currentQuestion.text}
        </Text>

        {/* Answer Options */}
        <View>
          {currentQuestion.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={{
                backgroundColor:
                  responses[currentQuestion.id] === option
                    ? colors.accent + "15"
                    : colors.cardBackground,
                borderWidth: 2,
                borderColor:
                  responses[currentQuestion.id] === option
                    ? colors.accent
                    : colors.borderLight,
                borderRadius: 16,
                padding: 20,
                marginBottom: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
              activeOpacity={0.7}
              onPress={() => handleAnswer(currentQuestion.id, option)}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "500",
                  color:
                    responses[currentQuestion.id] === option
                      ? colors.accent
                      : colors.text,
                  flex: 1,
                }}
              >
                {option}
              </Text>
              {responses[currentQuestion.id] === option && (
                <CheckCircle size={24} color={colors.accent} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {blockedByNo ? (
          <View
            style={{
              marginTop: 10,
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              borderRadius: 16,
              padding: 14,
            }}
          >
            <Text
              style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}
            >
              Read this first
            </Text>
            <Text
              style={{
                marginTop: 6,
                color: colors.textMuted,
                fontSize: 12,
                lineHeight: 16,
              }}
            >
              We’ll hold this survey for now. Come back after you’ve read about
              the story.
            </Text>

            <View style={{ height: 10 }} />

            {sourceLinks.length === 0 ? (
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                No sources available.
              </Text>
            ) : (
              sourceLinks.slice(0, 6).map((s, idx) => {
                const title = typeof s?.title === "string" ? s.title : "";
                const link = typeof s?.link === "string" ? s.link : "";
                const displayLink =
                  typeof s?.displayLink === "string" ? s.displayLink : "";

                const label = title || displayLink || `Source ${idx + 1}`;
                const canOpen = !!link;

                const handleOpen = async () => {
                  if (!canOpen) return;
                  try {
                    await Linking.openURL(link);
                  } catch (e) {
                    console.error(e);
                  }
                };

                return (
                  <TouchableOpacity
                    key={`src-${idx}`}
                    onPress={handleOpen}
                    disabled={!canOpen}
                    activeOpacity={0.8}
                    style={{
                      paddingVertical: 10,
                      borderTopWidth: idx === 0 ? 0 : 1,
                      borderTopColor: colors.borderLight,
                    }}
                  >
                    <Text
                      style={{
                        color: canOpen ? colors.accent : colors.textMuted,
                        fontSize: 13,
                        fontWeight: "700",
                      }}
                      numberOfLines={2}
                    >
                      {label}
                    </Text>
                    {link ? (
                      <Text
                        style={{
                          marginTop: 4,
                          color: colors.textMuted,
                          fontSize: 11,
                        }}
                        numberOfLines={1}
                      >
                        {link}
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Button */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 20,
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: colors.accent,
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: "center",
            opacity: nextButtonDisabled ? 0.5 : 1,
          }}
          activeOpacity={0.8}
          onPress={handleBottomPress}
          disabled={nextButtonDisabled}
        >
          <Text
            style={{
              color: "white",
              fontSize: 16,
              fontWeight: "600",
            }}
          >
            {nextButtonLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

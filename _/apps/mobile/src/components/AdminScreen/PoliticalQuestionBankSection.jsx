import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { usePoliticalQuestionBank } from "@/hooks/usePoliticalQuestionBank";
import {
  usePoliticalQuestionDispatchSettings,
  usePoliticalBankDispatchPreview,
} from "@/hooks/usePoliticalQuestionDispatchSettings";
import {
  useScheduledPoliticalBankDispatches,
  useCancelScheduledPoliticalBankDispatch,
} from "@/hooks/usePoliticalQuestionBankSchedules";
import {
  useAddPoliticalBankQuestion,
  useDeletePoliticalBankQuestion,
  useRunPoliticalBankDispatch,
  usePreviewPoliticalBankQuestionDispatch,
  useSendPoliticalBankQuestionNow,
  useSchedulePoliticalBankQuestion,
  useUpdateCountryLeader,
  useUpdatePoliticalDispatchSettings,
} from "@/hooks/usePoliticalQuestionBankMutations";
import { usePoliticalQuestionBankState } from "@/hooks/usePoliticalQuestionBankState";
import { usePoliticalQuestionBankHandlers } from "@/hooks/usePoliticalQuestionBankHandlers";
import { ScheduledOneOffsSection } from "./PoliticalQuestionBankSection/ScheduledOneOffsSection";
import { AutoSendSettingsSection } from "./PoliticalQuestionBankSection/AutoSendSettingsSection";
import { LeaderSection } from "./PoliticalQuestionBankSection/LeaderSection";
import { AddQuestionSection } from "./PoliticalQuestionBankSection/AddQuestionSection";
import { SavedQuestionsSection } from "./PoliticalQuestionBankSection/SavedQuestionsSection";

const DEFAULT_TOPICS = ["politics", "sports", "tech", "entertainment"];

function toTitle(topic) {
  const t = typeof topic === "string" ? topic.trim().toLowerCase() : "";
  if (!t) return "Topic";
  if (t === "politics") return "Politics";
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function PoliticalQuestionBankSection({ enabled, colors }) {
  const [activeTopic, setActiveTopic] = useState("politics");

  const bankQuery = usePoliticalQuestionBank(enabled, activeTopic);
  const settingsQuery = usePoliticalQuestionDispatchSettings(
    enabled,
    activeTopic,
  );
  const previewQuery = usePoliticalBankDispatchPreview(enabled, {
    force: true,
    topic: activeTopic,
  });

  const scheduledQuery = useScheduledPoliticalBankDispatches(
    enabled,
    activeTopic,
  );
  const cancelScheduled = useCancelScheduledPoliticalBankDispatch();

  const addQuestion = useAddPoliticalBankQuestion();
  const deleteQuestion = useDeletePoliticalBankQuestion();
  const updateLeader = useUpdateCountryLeader();
  const updateSettings = useUpdatePoliticalDispatchSettings();
  const runDispatch = useRunPoliticalBankDispatch();

  const previewOneOff = usePreviewPoliticalBankQuestionDispatch();
  const sendQuestionNow = useSendPoliticalBankQuestionNow();
  const scheduleQuestion = useSchedulePoliticalBankQuestion();

  const state = usePoliticalQuestionBankState({
    topic: activeTopic,
    bankQuery,
    settingsQuery,
    previewQuery,
    scheduledQuery,
  });

  const handlers = usePoliticalQuestionBankHandlers({
    topic: activeTopic,
    userCountry: state.userCountry,
    leaderDraft: state.leaderDraft,
    intervalDraft: state.intervalDraft,
    enabledDraft: state.enabledDraft,
    baseText: state.baseText,
    optionsText: state.optionsText,
    format: state.format,
    dispatchDrafts: state.dispatchDrafts,
    updateLeader,
    updateSettings,
    runDispatch,
    addQuestion,
    deleteQuestion,
    previewOneOff,
    sendQuestionNow,
    scheduleQuestion,
    cancelScheduled,
    bankQuery,
    settingsQuery,
    previewQuery,
    scheduledQuery,
    setBaseText: state.setBaseText,
    setOptionsText: state.setOptionsText,
    setFormat: state.setFormat,
    setDispatchDrafts: state.setDispatchDrafts,
  });

  const loadingAny = bankQuery.isLoading || settingsQuery.isLoading;

  const sendNowDisabled = runDispatch.isPending;
  const refreshDisabled = previewQuery.isFetching;

  const topicsFromApi = Array.isArray(bankQuery.data?.topics)
    ? bankQuery.data.topics
    : [];

  const topicCountsMap = useMemo(() => {
    const m = new Map();
    for (const t of topicsFromApi) {
      const key = typeof t?.topic === "string" ? t.topic : "";
      const count = Number(t?.count);
      if (!key) continue;
      m.set(key, Number.isFinite(count) ? count : 0);
    }
    return m;
  }, [topicsFromApi]);

  const topics = useMemo(() => {
    const set = new Set(DEFAULT_TOPICS);
    for (const t of topicsFromApi) {
      if (typeof t?.topic === "string" && t.topic.trim()) {
        set.add(t.topic.trim());
      }
    }
    return Array.from(set);
  }, [topicsFromApi]);

  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 18 }}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => state.setExpanded((p) => !p)}
        style={{
          backgroundColor: colors.cardBackground,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.cardBorder,
          padding: 16,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "900", color: colors.text }}>
          Auto-send folders (by topic)
        </Text>
        <View style={{ height: 6 }} />
        <Text style={{ color: colors.textMuted, lineHeight: 18 }}>
          {state.headerSubtitle}
        </Text>
      </TouchableOpacity>

      {!state.expanded ? null : (
        <View style={{ marginTop: 14 }}>
          <ScrollView
            horizontal
            style={{ flexGrow: 0 }}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingVertical: 6 }}
          >
            {topics.map((t) => {
              const active = t === activeTopic;
              const count = Number(topicCountsMap.get(t)) || 0;

              return (
                <TouchableOpacity
                  key={t}
                  activeOpacity={0.85}
                  onPress={() => setActiveTopic(t)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : colors.cardBorder,
                    backgroundColor: active
                      ? colors.primary
                      : colors.cardBackground,
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "900",
                      color: active ? "#FFFFFF" : colors.text,
                      fontSize: 13,
                    }}
                  >
                    {toTitle(t)} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {loadingAny ? (
            <View style={{ paddingVertical: 18 }}>
              <ActivityIndicator />
            </View>
          ) : bankQuery.error || settingsQuery.error ? (
            <Text style={{ color: colors.textSecondary }}>
              Could not load question bank.
            </Text>
          ) : null}

          <ScheduledOneOffsSection
            scheduledItems={state.scheduledItems}
            scheduledQuery={scheduledQuery}
            cancelScheduled={cancelScheduled}
            onCancelScheduled={handlers.onCancelScheduled}
            colors={colors}
          />

          <AutoSendSettingsSection
            recipientStatusText={state.recipientStatusText}
            enabledDraft={state.enabledDraft}
            setEnabledDraft={state.setEnabledDraft}
            intervalDraft={state.intervalDraft}
            setIntervalDraft={state.setIntervalDraft}
            updateSettings={updateSettings}
            onSaveSettings={handlers.onSaveSettings}
            refreshDisabled={refreshDisabled}
            onRefreshCount={handlers.onRefreshCount}
            sendNowDisabled={sendNowDisabled}
            onSendNow={handlers.onSendNow}
            colors={colors}
          />

          {state.isPolitics ? (
            <LeaderSection
              userCountry={state.userCountry}
              leaderName={state.leaderName}
              leaderDraft={state.leaderDraft}
              setLeaderDraft={state.setLeaderDraft}
              updateLeader={updateLeader}
              onSaveLeader={handlers.onSaveLeader}
              colors={colors}
            />
          ) : null}

          <AddQuestionSection
            format={state.format}
            setFormat={state.setFormat}
            baseText={state.baseText}
            setBaseText={state.setBaseText}
            optionsText={state.optionsText}
            setOptionsText={state.setOptionsText}
            addQuestion={addQuestion}
            onAddQuestion={handlers.onAddQuestion}
            colors={colors}
            topicLabel={toTitle(activeTopic)}
            isPolitics={state.isPolitics}
          />

          <SavedQuestionsSection
            questions={state.questions}
            deleteQuestion={deleteQuestion}
            sendQuestionNow={sendQuestionNow}
            scheduleQuestion={scheduleQuestion}
            dispatchDrafts={state.dispatchDrafts}
            setDispatchDrafts={state.setDispatchDrafts}
            onSendQuestionNow={handlers.onSendQuestionNow}
            onDeleteQuestion={handlers.onDeleteQuestion}
            onScheduleQuestion={handlers.onScheduleQuestion}
            colors={colors}
            topicLabel={toTitle(activeTopic)}
          />
        </View>
      )}
    </View>
  );
}

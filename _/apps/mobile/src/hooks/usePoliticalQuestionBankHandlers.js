import { useCallback } from "react";
import { Alert } from "react-native";

export function usePoliticalQuestionBankHandlers({
  topic,
  userCountry,
  leaderDraft,
  intervalDraft,
  enabledDraft,
  baseText,
  optionsText,
  format,
  dispatchDrafts,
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
  setBaseText,
  setOptionsText,
  setFormat,
  setDispatchDrafts,
}) {
  const topicKey =
    typeof topic === "string" && topic.trim() ? topic.trim() : "politics";
  const isPolitics = topicKey === "politics";

  const onSaveLeader = useCallback(async () => {
    if (!isPolitics) {
      return;
    }

    if (!userCountry) {
      Alert.alert(
        "Missing country",
        "Set your country in the Profile tab first so we know which leader to use.",
      );
      return;
    }

    const clean = leaderDraft.trim();
    if (!clean) {
      Alert.alert("Missing leader", "Type a leader name first.");
      return;
    }

    await updateLeader.mutateAsync({ country: userCountry, leaderName: clean });
    bankQuery.refetch();
  }, [isPolitics, userCountry, leaderDraft, updateLeader, bankQuery]);

  const onSaveSettings = useCallback(async () => {
    const n = Number(intervalDraft);
    if (!Number.isFinite(n) || n < 1) {
      Alert.alert("Invalid interval", "Interval must be 1 month or more.");
      return;
    }

    await updateSettings.mutateAsync({
      topic: topicKey,
      intervalMonths: n,
      enabled: enabledDraft,
    });
    settingsQuery.refetch();
  }, [intervalDraft, enabledDraft, updateSettings, settingsQuery, topicKey]);

  const onRefreshCount = useCallback(() => {
    previewQuery.refetch();
  }, [previewQuery]);

  const onSendNow = useCallback(async () => {
    const result = await runDispatch.mutateAsync({
      topic: topicKey,
      force: true,
    });
    const created = Array.isArray(result?.created) ? result.created : [];
    const total = Number(result?.totalRecipients) || 0;

    Alert.alert(
      "Sent",
      `Sent to ${total} user${total === 1 ? "" : "s"}. Created ${created.length} live survey${created.length === 1 ? "" : "s"}.`,
    );
  }, [runDispatch, topicKey]);

  const onAddQuestion = useCallback(async () => {
    const cleanText = baseText.trim();
    if (!cleanText) {
      Alert.alert("Missing question", "Type a question first.");
      return;
    }

    await addQuestion.mutateAsync({
      topic: topicKey,
      baseText: cleanText,
      options: optionsText.trim() ? optionsText.trim() : null,
      format,
    });

    setBaseText("");
    setOptionsText("");
    setFormat("multiple_choice");
    bankQuery.refetch();
  }, [
    baseText,
    optionsText,
    format,
    addQuestion,
    bankQuery,
    setBaseText,
    setOptionsText,
    setFormat,
    topicKey,
  ]);

  const onDeleteQuestion = useCallback(
    (id) => {
      const qid = Number(id);
      if (!Number.isFinite(qid)) {
        return;
      }

      Alert.alert("Delete bank question?", "This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteQuestion.mutateAsync({ id: qid });
            bankQuery.refetch();
            previewQuery.refetch();
          },
        },
      ]);
    },
    [deleteQuestion, bankQuery, previewQuery],
  );

  const onSendQuestionNow = useCallback(
    async (id) => {
      const qid = Number(id);
      if (!Number.isFinite(qid)) return;

      const d = dispatchDrafts?.[String(qid)] || {};
      const cleanCountry =
        typeof d?.country === "string" ? d.country.trim() : "";

      let previewTotal = null;
      try {
        const preview = await previewOneOff.mutateAsync({
          id: qid,
          country: cleanCountry || null,
        });
        previewTotal = Number(preview?.totalRecipients) || 0;
      } catch {
        // handled by hook
      }

      const countryLabel = cleanCountry ? ` in ${cleanCountry}` : "";
      const countLabel =
        typeof previewTotal === "number"
          ? ` to ${previewTotal} user${previewTotal === 1 ? "" : "s"}${countryLabel}`
          : countryLabel
            ? ` ${countryLabel}`
            : "";

      Alert.alert(
        "Send this question now?",
        `This will create live surveys${countLabel}.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Send",
            style: "default",
            onPress: async () => {
              const result = await sendQuestionNow.mutateAsync({
                id: qid,
                country: cleanCountry || null,
              });
              const created = Array.isArray(result?.created)
                ? result.created
                : [];
              const total = Number(result?.totalRecipients) || 0;

              Alert.alert(
                "Sent",
                `Sent to ${total} user${total === 1 ? "" : "s"}. Created ${created.length} live survey${created.length === 1 ? "" : "s"}.`,
              );
            },
          },
        ],
      );
    },
    [dispatchDrafts, previewOneOff, sendQuestionNow],
  );

  const onScheduleQuestion = useCallback(
    async (id) => {
      const qid = Number(id);
      if (!Number.isFinite(qid)) return;

      const d = dispatchDrafts?.[String(qid)] || {};
      const sendAt = typeof d?.sendAt === "string" ? d.sendAt.trim() : "";
      const cleanCountry =
        typeof d?.country === "string" ? d.country.trim() : "";

      if (!sendAt) {
        Alert.alert(
          "Missing date/time",
          "Type a date/time like 2026-03-01T15:30 (UTC).",
        );
        return;
      }

      const result = await scheduleQuestion.mutateAsync({
        id: qid,
        sendAt,
        country: cleanCountry || null,
      });

      if (result?.ok) {
        Alert.alert("Scheduled", "This question has been scheduled.");
        scheduledQuery.refetch();
        setDispatchDrafts((prev) => ({
          ...prev,
          [String(qid)]: { ...prev?.[String(qid)], sendAt: "" },
        }));
      }
    },
    [dispatchDrafts, scheduleQuestion, scheduledQuery, setDispatchDrafts],
  );

  const onCancelScheduled = useCallback(
    (scheduleId) => {
      const sid = Number(scheduleId);
      if (!Number.isFinite(sid)) return;

      Alert.alert("Cancel scheduled send?", "This cannot be undone.", [
        { text: "Keep", style: "cancel" },
        {
          text: "Cancel send",
          style: "destructive",
          onPress: async () => {
            await cancelScheduled.mutateAsync({ id: sid });
            scheduledQuery.refetch();
          },
        },
      ]);
    },
    [cancelScheduled, scheduledQuery],
  );

  return {
    onSaveLeader,
    onSaveSettings,
    onRefreshCount,
    onSendNow,
    onAddQuestion,
    onDeleteQuestion,
    onSendQuestionNow,
    onScheduleQuestion,
    onCancelScheduled,
  };
}

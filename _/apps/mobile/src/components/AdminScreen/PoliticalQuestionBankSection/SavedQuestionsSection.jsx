import React from "react";
import { View, Text } from "react-native";
import { SectionCard } from "./SectionCard";
import { SavedQuestionCard } from "./SavedQuestionCard";

export function SavedQuestionsSection({
  questions,
  deleteQuestion,
  sendQuestionNow,
  scheduleQuestion,
  dispatchDrafts,
  setDispatchDrafts,
  onSendQuestionNow,
  onDeleteQuestion,
  onScheduleQuestion,
  colors,
  topicLabel,
}) {
  const label =
    typeof topicLabel === "string" && topicLabel.trim()
      ? topicLabel.trim()
      : "Folder";

  return (
    <SectionCard
      title={`${label} • Saved questions (${questions.length})`}
      subtitle="These are templates. You can send one immediately, or schedule it (with time)."
      colors={colors}
    >
      {questions.length === 0 ? (
        <Text style={{ color: colors.textSecondary }}>
          No bank questions in this folder yet.
        </Text>
      ) : (
        <View style={{ gap: 12 }}>
          {questions.slice(0, 40).map((q) => (
            <SavedQuestionCard
              key={String(q?.id)}
              question={q}
              deleteQuestion={deleteQuestion}
              sendQuestionNow={sendQuestionNow}
              scheduleQuestion={scheduleQuestion}
              dispatchDrafts={dispatchDrafts}
              setDispatchDrafts={setDispatchDrafts}
              onSendQuestionNow={onSendQuestionNow}
              onDeleteQuestion={onDeleteQuestion}
              onScheduleQuestion={onScheduleQuestion}
              colors={colors}
            />
          ))}
        </View>
      )}
    </SectionCard>
  );
}

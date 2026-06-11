import React from "react";
import { View, Text } from "react-native";
import { SectionCard } from "./SectionCard";
import { FieldLabel } from "./FieldLabel";
import { TextField } from "./TextField";
import { OptionPill } from "./OptionPill";
import { PrimaryButton } from "./PrimaryButton";

export function AddQuestionSection({
  format,
  setFormat,
  baseText,
  setBaseText,
  optionsText,
  setOptionsText,
  addQuestion,
  onAddQuestion,
  colors,
  topicLabel,
  isPolitics,
}) {
  const label =
    typeof topicLabel === "string" && topicLabel.trim()
      ? topicLabel.trim()
      : "this folder";

  const subtitle = isPolitics
    ? "Tip: you can include {DATE}, {LEADER}, {COUNTRY}. If you don't, we'll prefix the question so date + leader are still included."
    : "Tip: you can include {DATE} and {COUNTRY}. If you don't include {DATE}, we'll prefix the question so the date is still included.";

  const placeholder = isPolitics
    ? 'e.g. "Overall, is {COUNTRY} headed in the right direction or wrong direction?"'
    : 'e.g. "As of {DATE}, how do you feel about the latest in {COUNTRY}?"';

  return (
    <SectionCard
      title={`Add a bank question (${label})`}
      subtitle={subtitle}
      colors={colors}
    >
      <FieldLabel colors={colors}>Format</FieldLabel>
      <View style={{ height: 10 }} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <OptionPill
          label="Multiple choice"
          active={format === "multiple_choice"}
          onPress={() => setFormat("multiple_choice")}
          colors={colors}
        />
        <OptionPill
          label="Likert / rating"
          active={format === "rating"}
          onPress={() => setFormat("rating")}
          colors={colors}
        />
        <OptionPill
          label="Free text"
          active={format === "free_text"}
          onPress={() => setFormat("free_text")}
          colors={colors}
        />
      </View>

      <View style={{ height: 14 }} />
      <FieldLabel colors={colors}>Question text</FieldLabel>
      <View style={{ height: 8 }} />
      <TextField
        value={baseText}
        onChangeText={setBaseText}
        placeholder={placeholder}
        multiline
        colors={colors}
      />

      <View style={{ height: 14 }} />
      <FieldLabel colors={colors}>Options (comma-separated)</FieldLabel>
      <View style={{ height: 8 }} />
      <TextField
        value={optionsText}
        onChangeText={setOptionsText}
        placeholder="e.g. Option A, Option B"
        multiline={false}
        colors={colors}
      />
      <View style={{ height: 8 }} />
      <Text style={{ color: colors.textMuted, lineHeight: 18 }}>
        Options are required for sending (multiple choice).
      </Text>

      <View style={{ height: 12 }} />
      <PrimaryButton
        label={addQuestion.isPending ? "Adding…" : "Add question"}
        onPress={onAddQuestion}
        disabled={addQuestion.isPending}
        colors={colors}
      />
    </SectionCard>
  );
}

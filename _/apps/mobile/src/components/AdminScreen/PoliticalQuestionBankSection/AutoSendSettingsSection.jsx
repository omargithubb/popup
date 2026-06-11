import React from "react";
import { View, Text } from "react-native";
import { SectionCard } from "./SectionCard";
import { FieldLabel } from "./FieldLabel";
import { TextField } from "./TextField";
import { OptionPill } from "./OptionPill";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";

export function AutoSendSettingsSection({
  recipientStatusText,
  enabledDraft,
  setEnabledDraft,
  intervalDraft,
  setIntervalDraft,
  updateSettings,
  onSaveSettings,
  refreshDisabled,
  onRefreshCount,
  sendNowDisabled,
  onSendNow,
  colors,
}) {
  return (
    <SectionCard
      title="Auto-send settings"
      subtitle="This will automatically send the next bank question to all users (by country). It runs when the hourly generator runs."
      colors={colors}
    >
      <Text style={{ color: colors.textMuted, lineHeight: 18 }}>
        {recipientStatusText}
      </Text>

      <View style={{ height: 14 }} />
      <FieldLabel colors={colors}>Enabled</FieldLabel>
      <View style={{ height: 10 }} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <OptionPill
          label="On"
          active={enabledDraft}
          onPress={() => setEnabledDraft(true)}
          colors={colors}
        />
        <OptionPill
          label="Off"
          active={!enabledDraft}
          onPress={() => setEnabledDraft(false)}
          colors={colors}
        />
      </View>

      <View style={{ height: 14 }} />
      <FieldLabel colors={colors}>Interval (months)</FieldLabel>
      <View style={{ height: 8 }} />
      <TextField
        value={intervalDraft}
        onChangeText={setIntervalDraft}
        placeholder="4"
        multiline={false}
        colors={colors}
      />

      <View style={{ height: 12 }} />
      <PrimaryButton
        label={updateSettings.isPending ? "Saving…" : "Save settings"}
        onPress={onSaveSettings}
        disabled={updateSettings.isPending}
        colors={colors}
      />

      <View style={{ height: 10 }} />
      <SecondaryButton
        label={refreshDisabled ? "Refreshing…" : "Refresh count"}
        onPress={onRefreshCount}
        disabled={refreshDisabled}
        colors={colors}
      />

      <View style={{ height: 10 }} />
      <SecondaryButton
        label={sendNowDisabled ? "Sending…" : "Send now"}
        onPress={onSendNow}
        disabled={sendNowDisabled}
        colors={colors}
      />
    </SectionCard>
  );
}

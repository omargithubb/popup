import React from "react";
import { View, Text } from "react-native";
import { SectionCard } from "./SectionCard";
import { FieldLabel } from "./FieldLabel";
import { TextField } from "./TextField";
import { PrimaryButton } from "./PrimaryButton";

export function LeaderSection({
  userCountry,
  leaderName,
  leaderDraft,
  setLeaderDraft,
  updateLeader,
  onSaveLeader,
  colors,
}) {
  return (
    <SectionCard
      title="Leader for your country"
      subtitle="Used when rendering questions (date + leader are always included)."
      colors={colors}
    >
      <Text style={{ color: colors.textMuted }}>
        Country: {userCountry || "(set in Profile)"}
      </Text>
      <View style={{ height: 6 }} />
      <Text style={{ color: colors.textMuted }}>
        Current leader: {leaderName || "(not set)"}
      </Text>

      <View style={{ height: 14 }} />
      <FieldLabel colors={colors}>Update leader name</FieldLabel>
      <View style={{ height: 8 }} />
      <TextField
        value={leaderDraft}
        onChangeText={setLeaderDraft}
        placeholder="e.g. Donald Trump"
        multiline={false}
        colors={colors}
      />

      <View style={{ height: 12 }} />
      <PrimaryButton
        label={updateLeader.isPending ? "Saving…" : "Save leader"}
        onPress={onSaveLeader}
        disabled={updateLeader.isPending}
        colors={colors}
      />
    </SectionCard>
  );
}

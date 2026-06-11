import React from "react";
import { View, Text } from "react-native";
import { SectionCard } from "./SectionCard";
import { SecondaryButton } from "./SecondaryButton";

export function ScheduledOneOffsSection({
  scheduledItems,
  scheduledQuery,
  cancelScheduled,
  onCancelScheduled,
  colors,
}) {
  return (
    <SectionCard
      title={`Scheduled one-offs (${scheduledItems.length})`}
      subtitle="These are individual bank questions scheduled for a future date/time."
      colors={colors}
    >
      {scheduledQuery.isLoading ? (
        <Text style={{ color: colors.textMuted }}>Loading…</Text>
      ) : scheduledItems.length === 0 ? (
        <Text style={{ color: colors.textSecondary }}>None scheduled.</Text>
      ) : (
        <View style={{ gap: 12 }}>
          {scheduledItems.slice(0, 20).map((s) => {
            const sendAtDate = s?.sendAt ? new Date(s.sendAt) : null;
            const sendAtLabel =
              sendAtDate && Number.isFinite(sendAtDate.getTime())
                ? sendAtDate.toLocaleString()
                : String(s?.sendAt || "");

            const targetLabel = s?.targetCountry
              ? ` • ${String(s.targetCountry)}`
              : "";

            const cancellingThis =
              cancelScheduled.isPending &&
              Number(cancelScheduled.variables?.id) === Number(s?.id);

            return (
              <View
                key={String(s.id)}
                style={{
                  borderWidth: 1,
                  borderColor: colors.borderLight,
                  borderRadius: 14,
                  padding: 12,
                  backgroundColor: colors.background,
                }}
              >
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  #{s.id} • Bank #{s.bankQuestionId}
                  {targetLabel}
                </Text>
                <View style={{ height: 6 }} />
                <Text style={{ color: colors.text, fontWeight: "900" }}>
                  {sendAtLabel}
                </Text>
                <View style={{ height: 6 }} />
                <Text style={{ color: colors.textSecondary, lineHeight: 20 }}>
                  {String(s?.baseText || "")}
                </Text>

                <View style={{ height: 10 }} />
                <SecondaryButton
                  label={cancellingThis ? "Cancelling…" : "Cancel"}
                  onPress={() => onCancelScheduled(s.id)}
                  disabled={cancellingThis}
                  colors={colors}
                />
              </View>
            );
          })}
        </View>
      )}
    </SectionCard>
  );
}

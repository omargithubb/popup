import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

export function AdminHeader({ adminTab, setAdminTab, colors, insets }) {
  const headerTitle =
    adminTab === "create"
      ? "Create Survey"
      : adminTab === "pending"
        ? "Pending Approval"
        : "All Survey Results";

  const headerSubtitle =
    adminTab === "create"
      ? "Design and send to specific groups"
      : adminTab === "pending"
        ? "Swipe through AI drafts and approve what goes live"
        : "Open results for any survey you've created";

  return (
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
      <Text
        style={{
          fontSize: 28,
          fontWeight: "700",
          color: colors.text,
          marginBottom: 10,
        }}
      >
        {headerTitle}
      </Text>
      <Text
        style={{
          fontSize: 15,
          color: colors.textSecondary,
        }}
      >
        {headerSubtitle}
      </Text>

      <View style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
        {[
          { key: "create", label: "Create" },
          { key: "pending", label: "Pending" },
          { key: "results", label: "Results" },
        ].map((t) => {
          const active = adminTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 12,
                backgroundColor: active ? colors.accent : colors.cardBackground,
                borderWidth: 1,
                borderColor: active ? colors.accent : colors.borderLight,
                alignItems: "center",
              }}
              activeOpacity={0.8}
              onPress={() => setAdminTab(t.key)}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: active ? "white" : colors.text,
                }}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

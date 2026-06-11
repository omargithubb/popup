import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from "react-native";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import { X, RefreshCw } from "lucide-react-native";

function normalizeTrends(trends) {
  const arr = Array.isArray(trends) ? trends : [];
  const cleaned = arr
    .map((t) => (typeof t === "string" ? t.trim() : ""))
    .filter(Boolean);

  const seen = new Set();
  const uniq = [];
  cleaned.forEach((t) => {
    const key = t.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    uniq.push(t);
  });

  return uniq;
}

export function XTrendPickerModal({
  visible,
  onClose,
  trends,
  isLoading,
  onSelectTrend,
  onRefresh,
  colors,
  insets,
  sourceUrl,
  usedFallback,
  warning,
  debug,
}) {
  const list = useMemo(() => normalizeTrends(trends), [trends]);

  const [manualTrend, setManualTrend] = useState("");

  const helperLine = useMemo(() => {
    const src =
      typeof sourceUrl === "string" && sourceUrl.trim() ? sourceUrl : "";
    if (src) return `Pulled from Google Trends: ${src}`;
    return "Pulled from Google Trends: Trending now";
  }, [sourceUrl, usedFallback]);

  const debugText = useMemo(() => {
    if (!debug || typeof debug !== "object") return "";

    const tn =
      debug?.trendingNow && typeof debug.trendingNow === "object"
        ? debug.trendingNow
        : {};
    const rss = debug?.rss && typeof debug.rss === "object" ? debug.rss : {};
    const api = debug?.api && typeof debug.api === "object" ? debug.api : {};

    const lines = [];

    if (Object.keys(tn).length > 0) {
      const ok = tn.ok === true ? "ok" : "fail";
      const parsed = typeof tn.parsedCount === "number" ? tn.parsedCount : null;
      lines.push(
        `TrendingNow scrape: ${ok}${parsed === null ? "" : ` (parsed ${parsed})`}`,
      );
    }

    if (Object.keys(rss).length > 0) {
      const ok = rss.ok === true ? "ok" : "fail";
      const status = typeof rss.status === "number" ? rss.status : null;
      const parsed =
        typeof rss.parsedCount === "number" ? rss.parsedCount : null;
      const parts = [];
      parts.push(`RSS: ${ok}`);
      if (status !== null) parts.push(`status ${status}`);
      if (parsed !== null) parts.push(`parsed ${parsed}`);
      lines.push(parts.join(" • "));
    }

    if (Object.keys(api).length > 0) {
      const ok = api.ok === true ? "ok" : "fail";
      const status = typeof api.status === "number" ? api.status : null;
      const parsed =
        typeof api.parsedCount === "number" ? api.parsedCount : null;
      const parts = [];
      parts.push(`DailyTrends API: ${ok}`);
      if (status !== null) parts.push(`status ${status}`);
      if (parsed !== null) parts.push(`parsed ${parsed}`);
      lines.push(parts.join(" • "));
    }

    return lines.join("\n");
  }, [debug]);

  const handleUseManual = useCallback(() => {
    const t = typeof manualTrend === "string" ? manualTrend.trim() : "";
    if (!t) return;
    onSelectTrend(t);
    setManualTrend("");
  }, [manualTrend, onSelectTrend]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View
            style={{
              paddingTop: insets.top + 20,
              paddingHorizontal: 20,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontSize: 18, fontWeight: "900", color: colors.text }}
              >
                Pick a US Google trend
              </Text>
              <Text
                style={{ marginTop: 4, fontSize: 12, color: colors.textMuted }}
              >
                {helperLine}
              </Text>
            </View>

            <TouchableOpacity
              onPress={onRefresh}
              activeOpacity={0.8}
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <RefreshCw size={18} color={colors.text} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.8}
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <X size={18} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: insets.bottom + 24,
            }}
            showsVerticalScrollIndicator={false}
          >
            {isLoading ? (
              <View
                style={{
                  paddingVertical: 24,
                  alignItems: "center",
                }}
              >
                <ActivityIndicator color={colors.accent} />
                <Text
                  style={{
                    marginTop: 10,
                    color: colors.textMuted,
                    fontSize: 13,
                  }}
                >
                  Loading trends…
                </Text>
              </View>
            ) : null}

            {!isLoading && warning ? (
              <View
                style={{
                  marginBottom: 12,
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  {warning}
                </Text>
              </View>
            ) : null}

            {!isLoading && debugText ? (
              <View
                style={{
                  marginBottom: 12,
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 12,
                    fontWeight: "800",
                    marginBottom: 6,
                  }}
                >
                  Debug
                </Text>
                <Text
                  style={{
                    color: colors.textMuted,
                    fontSize: 11,
                    lineHeight: 14,
                  }}
                >
                  {debugText}
                </Text>
              </View>
            ) : null}

            <View
              style={{
                marginBottom: 12,
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                borderRadius: 12,
                padding: 12,
              }}
            >
              <Text
                style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}
              >
                Enter a trend manually
              </Text>
              <Text
                style={{
                  marginTop: 6,
                  color: colors.textMuted,
                  fontSize: 12,
                  lineHeight: 16,
                }}
              >
                If Google Trends is blocked (reCAPTCHA), paste a trend phrase
                here.
              </Text>

              <TextInput
                value={manualTrend}
                onChangeText={setManualTrend}
                placeholder="e.g. winter storm watch"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                style={{
                  marginTop: 10,
                  borderWidth: 1,
                  borderColor: colors.borderInput,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  color: colors.text,
                  backgroundColor: colors.background,
                }}
              />

              <TouchableOpacity
                onPress={handleUseManual}
                activeOpacity={0.85}
                style={{
                  marginTop: 10,
                  backgroundColor: colors.accent,
                  borderRadius: 10,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 13, fontWeight: "900" }}
                >
                  Use this trend
                </Text>
              </TouchableOpacity>
            </View>

            {!isLoading && list.length === 0 ? (
              <View
                style={{
                  paddingVertical: 24,
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 14,
                    fontWeight: "800",
                  }}
                >
                  No trends found
                </Text>
                <Text
                  style={{
                    marginTop: 6,
                    color: colors.textMuted,
                    fontSize: 12,
                    lineHeight: 16,
                  }}
                >
                  Google Trends sometimes shows a reCAPTCHA to automated
                  requests. Tap refresh, or type a trend above.
                </Text>
              </View>
            ) : null}

            {list.map((t) => {
              const label = t;
              return (
                <TouchableOpacity
                  key={label}
                  onPress={() => onSelectTrend(label)}
                  activeOpacity={0.85}
                  style={{
                    backgroundColor: colors.cardBackground,
                    borderWidth: 1,
                    borderColor: colors.cardBorder,
                    borderRadius: 12,
                    paddingVertical: 14,
                    paddingHorizontal: 14,
                    marginBottom: 10,
                  }}
                >
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 15,
                      fontWeight: "800",
                    }}
                  >
                    {label}
                  </Text>
                  <Text
                    style={{
                      marginTop: 4,
                      color: colors.textMuted,
                      fontSize: 12,
                    }}
                  >
                    Generate a question from the X discussion about this topic.
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </KeyboardAvoidingAnimatedView>
    </Modal>
  );
}

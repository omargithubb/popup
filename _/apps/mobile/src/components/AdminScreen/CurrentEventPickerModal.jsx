import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { X, RefreshCw, Zap } from "lucide-react-native";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

const CATEGORY_ORDER = [
  "all",
  "politics",
  "sports",
  "tech",
  "entertainment",
  "world",
  "business",
  "science",
];

function categoryLabel(cat) {
  const labels = {
    all: "All",
    politics: "Politics",
    sports: "Sports",
    tech: "Tech",
    entertainment: "Entertainment",
    world: "World",
    business: "Business",
    science: "Science",
  };
  return labels[cat] ?? cat.charAt(0).toUpperCase() + cat.slice(1);
}

function EventCard({ event, onSelect, colors }) {
  const isLive = Boolean(event?.isLive);

  return (
    <TouchableOpacity
      onPress={() => onSelect(event)}
      activeOpacity={0.85}
      style={{
        backgroundColor: colors.cardBackground,
        borderWidth: 1,
        borderColor: isLive ? colors.accent : colors.cardBorder,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 14,
        marginBottom: 10,
      }}
    >
      {/* Live badge + category pill row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginBottom: 6,
        }}
      >
        {isLive ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 999,
              backgroundColor: colors.accent,
            }}
          >
            <Zap size={10} color="white" />
            <Text style={{ color: "white", fontSize: 10, fontWeight: "900" }}>
              LIVE
            </Text>
          </View>
        ) : null}

        {event?.category ? (
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 999,
              backgroundColor: colors.background,
              borderWidth: 1,
              borderColor: colors.borderLight,
            }}
          >
            <Text
              style={{
                color: colors.textMuted,
                fontSize: 10,
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {categoryLabel(event.category)}
            </Text>
          </View>
        ) : null}

        {event?.date ? (
          <Text style={{ color: colors.textMuted, fontSize: 11, marginLeft: "auto" }}>
            {event.date}
          </Text>
        ) : null}
      </View>

      {/* Title */}
      <Text
        style={{ color: colors.text, fontSize: 15, fontWeight: "800", lineHeight: 20 }}
      >
        {event?.title || ""}
      </Text>

      {/* Description */}
      {event?.description ? (
        <Text
          style={{
            marginTop: 4,
            color: colors.textSecondary,
            fontSize: 13,
            lineHeight: 18,
          }}
          numberOfLines={2}
        >
          {event.description}
        </Text>
      ) : null}

      <Text
        style={{ marginTop: 8, color: colors.textMuted, fontSize: 12 }}
      >
        Tap to generate a poll about this event →
      </Text>
    </TouchableOpacity>
  );
}

export function CurrentEventPickerModal({
  visible,
  onClose,
  events,
  isLoading,
  onSelectEvent,
  onRefresh,
  colors,
  insets,
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [manualTitle, setManualTitle] = useState("");

  const safeEvents = Array.isArray(events) ? events : [];

  const availableCategories = useMemo(() => {
    const cats = new Set(
      safeEvents
        .map((e) => (typeof e?.category === "string" ? e.category.toLowerCase() : ""))
        .filter(Boolean),
    );
    return CATEGORY_ORDER.filter(
      (c) => c === "all" || cats.has(c),
    );
  }, [safeEvents]);

  const filteredEvents = useMemo(() => {
    if (activeCategory === "all") return safeEvents;
    return safeEvents.filter(
      (e) =>
        typeof e?.category === "string" &&
        e.category.toLowerCase() === activeCategory,
    );
  }, [safeEvents, activeCategory]);

  const handleUseManual = () => {
    const title = typeof manualTitle === "string" ? manualTitle.trim() : "";
    if (!title) return;
    onSelectEvent({
      id: `manual_${Date.now()}`,
      title,
      description: "",
      category: "other",
      date: "",
      isLive: false,
      sourceUrl: "",
    });
    setManualTitle("");
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
        <View style={{ flex: 1, backgroundColor: colors.background }}>

          {/* Header */}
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
                Pick a current event
              </Text>
              <Text
                style={{ marginTop: 4, fontSize: 12, color: colors.textMuted }}
              >
                Generate a poll from something happening right now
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

          {!isLoading && safeEvents.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingVertical: 12,
                gap: 8,
              }}
            >
              {availableCategories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setActiveCategory(cat)}
                    activeOpacity={0.8}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 7,
                      borderRadius: 999,
                      backgroundColor: isActive ? colors.accent : colors.cardBackground,
                      borderWidth: 1,
                      borderColor: isActive ? colors.accent : colors.border,
                    }}
                  >
                    <Text
                      style={{
                        color: isActive ? "white" : colors.text,
                        fontSize: 13,
                        fontWeight: "700",
                      }}
                    >
                      {categoryLabel(cat)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : null}

          {/* Main list */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: insets.bottom + 24,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Loading state */}
            {isLoading ? (
              <View style={{ paddingVertical: 24, alignItems: "center" }}>
                <ActivityIndicator color={colors.accent} />
                <Text
                  style={{ marginTop: 10, color: colors.textMuted, fontSize: 13 }}
                >
                  Loading current events…
                </Text>
              </View>
            ) : null}

            {/* Manual entry — always shown so the admin has a fallback */}
            <View
              style={{
                marginBottom: 16,
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                borderRadius: 12,
                padding: 14,
              }}
            >
              <Text
                style={{ color: colors.text, fontSize: 13, fontWeight: "800" }}
              >
                Enter an event manually
              </Text>
              <Text
                style={{
                  marginTop: 5,
                  color: colors.textMuted,
                  fontSize: 12,
                  lineHeight: 16,
                }}
              >
                If the list doesn't include what you need, type the event name
                directly and the AI will generate a poll from it.
              </Text>
              <TextInput
                value={manualTitle}
                onChangeText={setManualTitle}
                placeholder="e.g. G7 summit in Canada"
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
                <Text style={{ color: "white", fontSize: 13, fontWeight: "900" }}>
                  Use this event
                </Text>
              </TouchableOpacity>
            </View>

            {/* Empty state */}
            {!isLoading && filteredEvents.length === 0 ? (
              <View
                style={{
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 10,
                }}
              >
                <Text
                  style={{ color: colors.text, fontSize: 14, fontWeight: "800" }}
                >
                  No events found
                </Text>
                <Text
                  style={{
                    marginTop: 6,
                    color: colors.textMuted,
                    fontSize: 12,
                    lineHeight: 16,
                  }}
                >
                  {activeCategory !== "all"
                    ? `No ${categoryLabel(activeCategory)} events right now. Try "All" or enter one manually above.`
                    : "No events loaded. Tap refresh, or enter one manually above."}
                </Text>
              </View>
            ) : null}

            {/* Event cards */}
            {filteredEvents.map((event) => (
              <EventCard
                key={event?.id ?? event?.title}
                event={event}
                onSelect={onSelectEvent}
                colors={colors}
              />
            ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingAnimatedView>
    </Modal>
  );
}
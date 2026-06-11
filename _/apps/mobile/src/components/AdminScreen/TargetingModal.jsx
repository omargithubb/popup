import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from "react-native";
import { X, ChevronRight } from "lucide-react-native";
import { interestsData } from "@/utils/interestsData";

const US_STATES = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
];

const ageRanges = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
const politicalOptions = [
  "Republican",
  "Democrat",
  "Third Party",
  "Independent",
];

function TargetingChip({ selected, label, onPress, colors }) {
  return (
    <TouchableOpacity
      key={label}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: selected ? colors.accent : colors.cardBackground,
        borderWidth: 1,
        borderColor: selected ? colors.accent : colors.borderLight,
      }}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: "500",
          color: selected ? "white" : colors.text,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function toggleTargetOption(array, setArray, value) {
  if (array.includes(value)) {
    setArray(array.filter((v) => v !== value));
  } else {
    setArray([...array, value]);
  }
}

export function TargetingModal({
  visible,
  onClose,
  targetAgeRanges,
  setTargetAgeRanges,
  targetPolitical,
  setTargetPolitical,
  targetInterests,
  setTargetInterests,
  targetRegions,
  setTargetRegions,
  targetOccupation,
  setTargetOccupation,
  colors,
  insets,
}) {
  const [expandedInterestCategory, setExpandedInterestCategory] =
    useState(null);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View
          style={{
            paddingTop: insets.top + 20,
            paddingHorizontal: 20,
            paddingBottom: 20,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontSize: 24,
              fontWeight: "700",
              color: colors.text,
            }}
          >
            Target Audience
          </Text>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Age Ranges */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 12,
            }}
          >
            Age Ranges
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 24,
            }}
          >
            {ageRanges.map((range) => (
              <TargetingChip
                key={range}
                selected={targetAgeRanges.includes(range)}
                label={range}
                onPress={() =>
                  toggleTargetOption(targetAgeRanges, setTargetAgeRanges, range)
                }
                colors={colors}
              />
            ))}
          </View>

          {/* Political Affiliation */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 12,
            }}
          >
            Political Affiliation
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 24,
            }}
          >
            {politicalOptions.map((option) => (
              <TargetingChip
                key={option}
                selected={targetPolitical.includes(option)}
                label={option}
                onPress={() =>
                  toggleTargetOption(
                    targetPolitical,
                    setTargetPolitical,
                    option,
                  )
                }
                colors={colors}
              />
            ))}
          </View>

          {/* US State */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            US State (optional)
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: colors.textMuted,
              marginBottom: 12,
            }}
          >
            Matches the last part of a user location, like "Los Angeles, CA".
          </Text>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 24,
            }}
          >
            {US_STATES.map((st) => (
              <TargetingChip
                key={st}
                selected={targetRegions.includes(st)}
                label={st}
                onPress={() =>
                  toggleTargetOption(targetRegions, setTargetRegions, st)
                }
                colors={colors}
              />
            ))}
          </View>

          {/* Occupation */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Occupation contains (optional)
          </Text>
          <TextInput
            style={{
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor: colors.borderInput,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 15,
              color: colors.text,
              marginBottom: 24,
            }}
            placeholder="e.g., teacher"
            placeholderTextColor={colors.placeholder}
            value={targetOccupation}
            onChangeText={setTargetOccupation}
          />

          {/* Interests */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Interests (optional)
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: colors.textMuted,
              marginBottom: 12,
            }}
          >
            Pick one or more interest details. Users must match at least one.
          </Text>

          {interestsData.map((category) => {
            const isExpanded = expandedInterestCategory === category.id;
            const selectedCount = category.subcategories.filter((s) =>
              targetInterests.includes(s),
            ).length;

            return (
              <View key={category.id} style={{ marginBottom: 16 }}>
                <TouchableOpacity
                  style={{
                    backgroundColor: colors.cardBackground,
                    borderRadius: 12,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: colors.cardBorder,
                  }}
                  activeOpacity={0.7}
                  onPress={() =>
                    setExpandedInterestCategory(isExpanded ? null : category.id)
                  }
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <Text style={{ fontSize: 24, marginRight: 12 }}>
                        {category.icon}
                      </Text>
                      <View>
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: "600",
                            color: colors.text,
                          }}
                        >
                          {category.name}
                        </Text>
                        {selectedCount > 0 && (
                          <Text
                            style={{
                              fontSize: 12,
                              color: colors.textMuted,
                              marginTop: 2,
                            }}
                          >
                            {selectedCount} selected
                          </Text>
                        )}
                      </View>
                    </View>
                    <ChevronRight
                      size={20}
                      color={colors.textMuted}
                      style={{
                        transform: [{ rotate: isExpanded ? "90deg" : "0deg" }],
                      }}
                    />
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={{ marginTop: 8, paddingLeft: 16 }}>
                    {category.subcategories.map((sub) => {
                      const selected = targetInterests.includes(sub);
                      return (
                        <TouchableOpacity
                          key={sub}
                          style={{
                            paddingHorizontal: 16,
                            paddingVertical: 10,
                            borderRadius: 8,
                            backgroundColor: selected
                              ? colors.accent + "20"
                              : colors.cardBackground,
                            borderWidth: 1,
                            borderColor: selected
                              ? colors.accent
                              : colors.borderLight,
                            marginBottom: 8,
                          }}
                          activeOpacity={0.7}
                          onPress={() =>
                            toggleTargetOption(
                              targetInterests,
                              setTargetInterests,
                              sub,
                            )
                          }
                        >
                          <Text
                            style={{
                              fontSize: 14,
                              color: selected ? colors.accent : colors.text,
                              fontWeight: selected ? "600" : "400",
                            }}
                          >
                            {sub}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}

          <Text
            style={{
              fontSize: 13,
              color: colors.textMuted,
              fontStyle: "italic",
              marginTop: 8,
            }}
          >
            Leave everything empty to send to everyone.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { Users, Flag, Calendar, MapPin, User } from "lucide-react-native";
import Carousel from "react-native-reanimated-carousel";
import { spiceLabel } from "@/utils/chartHelpers";
import { ResultChart } from "./ResultChart";

export function DemographicBreakdown({ question, palette, colors }) {
  const { width } = useWindowDimensions();

  const overallData = Array.isArray(question?.overall) ? question.overall : [];
  const political = Array.isArray(question?.byPolitical)
    ? question.byPolitical
    : [];
  const age = Array.isArray(question?.byAge) ? question.byAge : [];
  const gender = Array.isArray(question?.byGender) ? question.byGender : [];
  const location = Array.isArray(question?.byLocation)
    ? question.byLocation
    : [];
  const region = Array.isArray(question?.byRegion) ? question.byRegion : [];

  const carouselData = [
    {
      type: "overall",
      label: "Overall",
      icon: Users,
      data: overallData,
    },
    ...political.map((breakdown) => ({
      type: "political",
      label: breakdown.group,
      icon: Flag,
      data: breakdown.results,
      subtitle: "Political",
    })),
    ...age.map((breakdown) => ({
      type: "age",
      label: breakdown.group,
      icon: Calendar,
      data: breakdown.results,
      subtitle: "Age",
    })),
    ...gender.map((breakdown) => ({
      type: "gender",
      label: breakdown.group,
      icon: User,
      data: breakdown.results,
      subtitle: "Gender",
    })),
    ...location.map((breakdown) => ({
      type: "location",
      label: breakdown.group,
      icon: MapPin,
      data: breakdown.results,
      subtitle: "Location",
    })),
    // keep legacy region slides at the end (older surveys/UI expectations)
    ...region.map((breakdown) => ({
      type: "region",
      label: breakdown.group,
      icon: MapPin,
      data: breakdown.results,
      subtitle: "US Region",
    })),
  ];

  const renderCarouselItem = ({ item }) => {
    const Icon = item.icon;

    const sortedData = [...item.data].sort(
      (a, b) => b.percentage - a.percentage,
    );

    return (
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 18,
            paddingHorizontal: 20,
          }}
        >
          <Icon size={20} color={colors.accent} />
          <View style={{ marginLeft: 8, alignItems: "center" }}>
            <Text
              style={{ fontSize: 18, fontWeight: "800", color: colors.text }}
            >
              {item.label}
            </Text>
            {item.subtitle && (
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  marginTop: 2,
                }}
              >
                {item.subtitle} breakdown
              </Text>
            )}
          </View>
        </View>

        <View
          style={{
            backgroundColor: colors.cardBackground,
            borderWidth: 1,
            borderColor: colors.cardBorder,
            borderRadius: 16,
            padding: 16,
          }}
        >
          <ResultChart data={sortedData} palette={palette} colors={colors} />
        </View>

        <Text
          style={{
            fontSize: 12,
            color: colors.textMuted,
            textAlign: "center",
            marginTop: 10,
          }}
        >
          {item.data.reduce((sum, d) => sum + (d.count || 0), 0)} responses in
          this view
        </Text>
      </View>
    );
  };

  return (
    <View style={{ marginBottom: 28 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 6,
          paddingHorizontal: 20,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: colors.text,
            flex: 1,
          }}
        >
          {question.text}
        </Text>

        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 999,
            backgroundColor: colors.cardBackground,
            borderWidth: 1,
            borderColor: colors.borderLight,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: colors.textMuted,
              fontWeight: "800",
            }}
          >
            {spiceLabel(question?.spicyScore)}
          </Text>
        </View>
      </View>

      <Text
        style={{
          fontSize: 13,
          color: colors.textMuted,
          marginBottom: 16,
          paddingHorizontal: 20,
        }}
      >
        {question.totalResponses} total{" "}
        {question.totalResponses === 1 ? "response" : "responses"} • Swipe to
        see breakdowns
      </Text>

      <View style={{ height: 420 }}>
        <Carousel
          width={width}
          height={420}
          data={carouselData}
          renderItem={renderCarouselItem}
          loop={false}
          snapEnabled={true}
          pagingEnabled={true}
        />
      </View>
    </View>
  );
}

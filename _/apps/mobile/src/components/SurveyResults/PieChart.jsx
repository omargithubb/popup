import React from "react";
import { View, Text } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { describeArc } from "@/utils/chartHelpers";

export function PieChart({ data, palette, colors, size = 180 }) {
  const radius = size / 2;
  const cx = radius;
  const cy = radius;

  let startAngle = 0;

  const slices = data.map((d, idx) => {
    const angle = (d.percentage / 100) * 360;
    const endAngle = startAngle + angle;
    const path = describeArc(cx, cy, radius, startAngle, endAngle);
    const fill = palette[idx % palette.length];
    const slice = { path, fill };
    startAngle = endAngle;
    return slice;
  });

  return (
    <View style={{ alignItems: "center" }}>
      <Svg width={size} height={size}>
        <G>
          {slices.map((s, i) => (
            <Path key={i} d={s.path} fill={s.fill} />
          ))}
        </G>
      </Svg>

      {/* Legend */}
      <View
        style={{
          marginTop: 16,
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
          justifyContent: "center",
        }}
      >
        {data
          .slice()
          .sort((a, b) => b.percentage - a.percentage)
          .map((d, idx) => {
            const fill = palette[idx % palette.length];
            return (
              <View
                key={idx}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.borderLight,
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  borderRadius: 999,
                }}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: fill,
                    marginRight: 8,
                  }}
                />
                <Text style={{ fontSize: 12, color: colors.text }}>
                  {d.answer}: {d.percentage.toFixed(0)}%
                </Text>
              </View>
            );
          })}
      </View>
    </View>
  );
}

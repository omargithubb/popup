import React from "react";
import { Text } from "react-native";

export function FieldLabel({ children, colors }) {
  return (
    <Text style={{ fontSize: 12, fontWeight: "900", color: colors.text }}>
      {children}
    </Text>
  );
}

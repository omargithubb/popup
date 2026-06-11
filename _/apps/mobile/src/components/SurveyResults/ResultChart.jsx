import React from "react";
import { isNumericString } from "@/utils/chartHelpers";
import { PieChart } from "./PieChart";
import { BarChart } from "./BarChart";
import { ResultList } from "./ResultList";

export function ResultChart({ data, palette, colors }) {
  const answers = data.map((d) => String(d.answer || ""));
  const shortAnswers = answers.every((a) => a.length <= 25);
  const numericAnswers = answers.length > 0 && answers.every(isNumericString);

  if (numericAnswers) {
    return <PieChart data={data} palette={palette} colors={colors} />;
  }

  if (shortAnswers) {
    return <BarChart data={data} colors={colors} />;
  }

  return <ResultList data={data} colors={colors} />;
}

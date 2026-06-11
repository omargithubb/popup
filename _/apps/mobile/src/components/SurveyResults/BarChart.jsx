import React from "react";
import { View, Text, Dimensions } from "react-native";
import Svg, { G, Path, Line, Text as SvgText, TSpan } from "react-native-svg";

const { width } = Dimensions.get("window");

function splitAxisLabel(label) {
  const raw = typeof label === "string" ? label.trim() : "";
  if (!raw) return [""];
  const words = raw.split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length > 10 && current) {
      lines.push(current);
      current = w;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);

  return lines.slice(0, 2);
}

function roundedTopRectPath(x, y, w, h, r) {
  const safeH = Math.max(0, h);
  const safeW = Math.max(0, w);
  const radius = Math.max(0, Math.min(r, safeW / 2, safeH));

  const x0 = x;
  const y0 = y;
  const x1 = x + safeW;
  const y1 = y + safeH;

  const d = [
    `M ${x0} ${y1}`,
    `L ${x0} ${y0 + radius}`,
    `A ${radius} ${radius} 0 0 1 ${x0 + radius} ${y0}`,
    `L ${x1 - radius} ${y0}`,
    `A ${radius} ${radius} 0 0 1 ${x1} ${y0 + radius}`,
    `L ${x1} ${y1}`,
    "Z",
  ].join(" ");

  return d;
}

function niceStepSize(rawStep) {
  const s = Number(rawStep);
  if (!Number.isFinite(s) || s <= 0) return 1;

  const magnitude = Math.pow(10, Math.floor(Math.log10(s)));
  const norm = s / magnitude;

  let nice = 1;
  if (norm <= 1) nice = 1;
  else if (norm <= 2) nice = 2;
  else if (norm <= 5) nice = 5;
  else nice = 10;

  return nice * magnitude;
}

function buildCountAxis(maxCount) {
  const max = Number.isFinite(Number(maxCount)) ? Number(maxCount) : 0;
  const safeMax = Math.max(1, Math.ceil(max));

  const approxTicks = 5;
  const rawStep = safeMax / (approxTicks - 1);
  const step = niceStepSize(rawStep);

  const top = Math.max(step, Math.ceil(safeMax / step) * step);

  // Add a bit of headroom so value labels can sit above tall bars
  // without overlapping the bar itself.
  const paddedTop = top + step;

  const ticks = [];
  for (let v = 0; v <= top; v += step) {
    ticks.push(v);
  }

  return { yMax: paddedTop, ticks };
}

export function BarChart({ data, colors }) {
  const maxHeight = 200;

  const chartWidth = width - 40;

  const leftPad = 44;
  const rightPad = 14;
  const topPad = 14;
  const bottomPad = 56;

  const plotW = Math.max(10, chartWidth - leftPad - rightPad);
  const plotH = Math.max(10, maxHeight - topPad - bottomPad);

  const barColor = colors.accent;
  const gridColor = colors.borderLight;
  const axisColor = colors.borderLight;

  const safeData = Array.isArray(data) ? data : [];
  const n = safeData.length;

  if (n === 0) {
    return (
      <View style={{ paddingVertical: 12, alignItems: "center" }}>
        <Text style={{ color: colors.textMuted }}>No data</Text>
      </View>
    );
  }

  const counts = safeData.map((d) =>
    Number.isFinite(Number(d?.count)) ? Number(d.count) : 0,
  );
  const totalVotes = counts.reduce((sum, c) => sum + c, 0);
  const maxCount = counts.reduce((m, c) => Math.max(m, c), 0);

  const { yMax, ticks } = buildCountAxis(maxCount);

  const band = plotW / n;
  const barW = Math.max(14, Math.min(42, band * 0.58));

  const plotLeft = leftPad;
  const plotRight = leftPad + plotW;
  const plotTop = topPad;
  const plotBottom = topPad + plotH;

  const xLabel = "Answers";
  const yLabel = "# of votes";

  return (
    <View>
      <View
        style={{
          borderWidth: 1,
          borderColor: colors.borderLight,
          borderRadius: 16,
          backgroundColor: colors.cardBackground,
          paddingVertical: 10,
          overflow: "hidden",
        }}
      >
        <Svg width={chartWidth} height={maxHeight}>
          {/* plot background */}
          <Path
            d={`M ${plotLeft} ${plotTop} L ${plotRight} ${plotTop} L ${plotRight} ${plotBottom} L ${plotLeft} ${plotBottom} Z`}
            fill={colors.background}
          />

          {/* grid + y ticks */}
          {ticks.map((t) => {
            const y = plotBottom - (t / yMax) * plotH;
            const label = String(t);

            return (
              <G key={`yt-${t}`}>
                <Line
                  x1={plotLeft}
                  y1={y}
                  x2={plotRight}
                  y2={y}
                  stroke={gridColor}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
                <SvgText
                  x={plotLeft - 8}
                  y={y + 4}
                  fontSize={11}
                  fill={colors.textMuted}
                  textAnchor="end"
                >
                  {label}
                </SvgText>
              </G>
            );
          })}

          {/* axes */}
          <Line
            x1={plotLeft}
            y1={plotTop}
            x2={plotLeft}
            y2={plotBottom}
            stroke={axisColor}
            strokeWidth={1}
          />
          <Line
            x1={plotLeft}
            y1={plotBottom}
            x2={plotRight}
            y2={plotBottom}
            stroke={axisColor}
            strokeWidth={1}
          />

          {/* axis labels */}
          <SvgText
            x={14}
            y={plotTop + plotH / 2}
            fontSize={11}
            fill={colors.textMuted}
            textAnchor="middle"
            transform={`rotate(-90 14 ${plotTop + plotH / 2})`}
          >
            {yLabel}
          </SvgText>
          <SvgText
            x={plotLeft + plotW / 2}
            y={maxHeight - 10}
            fontSize={11}
            fill={colors.textMuted}
            textAnchor="middle"
          >
            {xLabel}
          </SvgText>

          {/* bars */}
          {safeData.map((d, idx) => {
            const count = Number.isFinite(Number(d?.count))
              ? Math.max(0, Number(d.count))
              : 0;
            const pct = totalVotes > 0 ? (count / totalVotes) * 100 : 0;

            const xCenter = plotLeft + idx * band + band / 2;
            const barX = xCenter - barW / 2;
            const barH = yMax > 0 ? (count / yMax) * plotH : 0;
            const barY = plotBottom - barH;

            const answer = typeof d?.answer === "string" ? d.answer : "";
            const lines = splitAxisLabel(answer);

            const labelText = `${count} (${Math.round(pct)}%)`;

            const barPath = roundedTopRectPath(barX, barY, barW, barH, 10);

            return (
              <G key={`bar-${idx}`}>
                <Path d={barPath} fill={barColor} />

                {/* count + pct label (kept above bar; yMax includes headroom) */}
                <SvgText
                  x={xCenter}
                  y={Math.max(plotTop + 10, barY - 6)}
                  fontSize={11}
                  fill={colors.textMuted}
                  textAnchor="middle"
                >
                  {labelText}
                </SvgText>

                {/* x tick label (2 lines max) */}
                <SvgText
                  x={xCenter}
                  y={plotBottom + 16}
                  fontSize={11}
                  fill={colors.textSecondary}
                  textAnchor="middle"
                >
                  {lines.map((line, lineIdx) => {
                    const dy = lineIdx === 0 ? 0 : 12;
                    return (
                      <TSpan key={`${idx}-l-${lineIdx}`} x={xCenter} dy={dy}>
                        {line}
                      </TSpan>
                    );
                  })}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
    </View>
  );
}

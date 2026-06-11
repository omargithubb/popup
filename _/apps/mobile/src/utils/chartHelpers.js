export function spiceLabel(score) {
  const safe = Number.isFinite(Number(score)) ? Number(score) : 3;
  const clamped = Math.min(Math.max(safe, 1), 5);
  return "🌶".repeat(clamped);
}

export function isNumericString(value) {
  if (value === null || value === undefined) return false;
  const str = String(value).trim();
  if (!str) return false;
  return /^-?\d+(\.\d+)?$/.test(str);
}

export function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;

  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

export function describeArc(x, y, radius, startAngle, endAngle) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);

  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  const d = [
    `M ${x} ${y}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");

  return d;
}

export function formatPercent(p) {
  if (!Number.isFinite(p)) return "0%";
  return `${p.toFixed(0)}%`;
}

export function pickPalette(accent) {
  return [
    accent,
    accent + "CC",
    accent + "99",
    accent + "66",
    accent + "33",
    "#10B981",
    "#F59E0B",
    "#3B82F6",
    "#8B5CF6",
  ];
}

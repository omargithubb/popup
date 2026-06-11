import { useState, useEffect, useMemo } from "react";
import { formatDateTime } from "@/utils/formatDateTime";

function toTitle(topic) {
  const t = typeof topic === "string" ? topic.trim().toLowerCase() : "";
  if (!t) return "Topic";
  if (t === "politics") return "Politics";
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function usePoliticalQuestionBankState({
  topic,
  bankQuery,
  settingsQuery,
  previewQuery,
  scheduledQuery,
}) {
  const topicKey =
    typeof topic === "string" && topic.trim() ? topic.trim() : "politics";
  const isPolitics = topicKey === "politics";

  const [expanded, setExpanded] = useState(true);
  const [leaderDraft, setLeaderDraft] = useState("");
  const [intervalDraft, setIntervalDraft] = useState("4");
  const [enabledDraft, setEnabledDraft] = useState(true);
  const [baseText, setBaseText] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [format, setFormat] = useState("multiple_choice");
  const [dispatchDrafts, setDispatchDrafts] = useState({});

  const userCountry =
    typeof bankQuery.data?.userCountry === "string"
      ? bankQuery.data.userCountry
      : "";
  const leaderName =
    typeof bankQuery.data?.leaderName === "string"
      ? bankQuery.data.leaderName
      : "";

  const questions = Array.isArray(bankQuery.data?.questions)
    ? bankQuery.data.questions
    : [];

  const intervalMonths = Number(settingsQuery.data?.intervalMonths);
  const intervalMonthsStr = Number.isFinite(intervalMonths)
    ? String(intervalMonths)
    : "4";

  const settingsEnabled = Boolean(settingsQuery.data?.enabled);

  const lastSentAt =
    typeof settingsQuery.data?.lastSentAt === "string"
      ? settingsQuery.data.lastSentAt
      : null;
  const nextSendAt =
    typeof settingsQuery.data?.nextSendAt === "string"
      ? settingsQuery.data.nextSendAt
      : null;

  // sync drafts when data arrives
  useEffect(() => {
    if (isPolitics && leaderName && !leaderDraft) {
      setLeaderDraft(leaderName);
    }
  }, [leaderName, leaderDraft, isPolitics]);

  useEffect(() => {
    if (intervalMonthsStr && intervalDraft === "4") {
      setIntervalDraft(intervalMonthsStr);
    }
  }, [intervalMonthsStr, intervalDraft]);

  useEffect(() => {
    setEnabledDraft(settingsEnabled);
  }, [settingsEnabled]);

  const headerSubtitle = useMemo(() => {
    if (!expanded) {
      return "Tap to manage folders (questions + auto-send).";
    }

    const folder = `Folder: ${toTitle(topicKey)}`;

    if (!isPolitics) {
      return folder;
    }

    const loc = userCountry
      ? `Country: ${userCountry}`
      : "Country: (set in Profile)";

    return `${folder} • ${loc}`;
  }, [expanded, userCountry, topicKey, isPolitics]);

  const recipientsSummary = useMemo(() => {
    const total = Number(previewQuery.data?.totalRecipients) || 0;
    const missing = Number(previewQuery.data?.missingCountryRecipients) || 0;
    const countries = Number(previewQuery.data?.countriesConsidered) || 0;

    if (!previewQuery.data) return "";

    const missingSuffix = missing > 0 ? ` (${missing} missing country)` : "";
    return `Will send to ${total} user${total === 1 ? "" : "s"} across ${countries} countr${countries === 1 ? "y" : "ies"}.${missingSuffix}`;
  }, [previewQuery.data]);

  const recipientStatusText = useMemo(() => {
    if (previewQuery.isLoading) {
      return "Calculating recipients…";
    }
    if (previewQuery.isError) {
      return "Could not calculate recipients.";
    }

    const summaryLine = recipientsSummary || "";
    const lastLine = `Last sent: ${lastSentAt ? formatDateTime(lastSentAt) : "Never"}`;
    const nextLine = `Next send: ${nextSendAt ? formatDateTime(nextSendAt) : "—"}`;

    const lines = [summaryLine, lastLine, nextLine].filter(Boolean);
    return lines.join("\n");
  }, [
    previewQuery.isLoading,
    previewQuery.isError,
    recipientsSummary,
    lastSentAt,
    nextSendAt,
  ]);

  const scheduledItems = Array.isArray(scheduledQuery.data?.scheduled)
    ? scheduledQuery.data.scheduled
    : [];

  return {
    expanded,
    setExpanded,
    leaderDraft,
    setLeaderDraft,
    intervalDraft,
    setIntervalDraft,
    enabledDraft,
    setEnabledDraft,
    baseText,
    setBaseText,
    optionsText,
    setOptionsText,
    format,
    setFormat,
    dispatchDrafts,
    setDispatchDrafts,
    userCountry,
    leaderName,
    questions,
    headerSubtitle,
    recipientStatusText,
    scheduledItems,
    topicKey,
    isPolitics,
  };
}

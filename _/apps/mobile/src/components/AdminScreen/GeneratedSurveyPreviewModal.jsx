import React, { useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, Modal } from "react-native";
import { X } from "lucide-react-native";
import * as Linking from "expo-linking";

function SectionTitle({ children, colors }) {
  return (
    <Text
      style={{
        fontSize: 16,
        fontWeight: "700",
        color: colors.text,
        marginBottom: 10,
      }}
    >
      {children}
    </Text>
  );
}

function Pill({ label, colors }) {
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: colors.cardBackground,
        borderWidth: 1,
        borderColor: colors.borderLight,
      }}
    >
      <Text style={{ color: colors.text, fontSize: 13, fontWeight: "600" }}>
        {label}
      </Text>
    </View>
  );
}

function spiceLabel(score) {
  const safe = Number.isFinite(Number(score)) ? Number(score) : null;
  const clamped = safe ? Math.min(Math.max(safe, 1), 5) : null;
  if (!clamped) return "—";
  return "🌶".repeat(clamped);
}

function sourceIndexesLabel(sourceIndexes) {
  const arr = Array.isArray(sourceIndexes) ? sourceIndexes : [];
  const nums = arr
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v))
    .map((v) => Math.trunc(v))
    .filter((v) => v > 0);

  if (nums.length === 0) return "—";
  const uniq = Array.from(new Set(nums));
  return uniq.map((n) => `#${n}`).join(", ");
}

export function GeneratedSurveyPreviewModal({
  visible,
  onClose,
  onUse,
  onRegenerate,
  generated,
  sources,
  colors,
  insets,
}) {
  const survey = generated?.survey || null;

  const article = generated?.article || null;
  const articleTitle = typeof article?.title === "string" ? article.title : "";
  const articleSourceName =
    typeof article?.sourceName === "string" ? article.sourceName : "";
  const articlePublicationDate =
    typeof article?.publicationDate === "string" ? article.publicationDate : "";
  const articleLink = typeof article?.link === "string" ? article.link : "";

  const title = typeof survey?.title === "string" ? survey.title : "";

  const surveySummary =
    typeof survey?.surveySummary === "string" ? survey.surveySummary : "";

  const surveyType =
    typeof survey?.surveyType === "string" ? survey.surveyType : "";

  const surveyTypeRationale =
    typeof survey?.surveyTypeRationale === "string"
      ? survey.surveyTypeRationale
      : "";

  const summaryText = surveySummary || "";
  const typeText = surveyType || "";
  const rationaleText = surveyTypeRationale || "";

  const questions = Array.isArray(survey?.questions) ? survey.questions : [];

  const safeSources = Array.isArray(sources) ? sources : [];
  const aiHints = generated?.aiHints || {};

  const debug = generated?.debug || null;
  const wantsLocalSources = Boolean(debug?.wantsLocalSources);
  const localDomains = Array.isArray(debug?.localDomains)
    ? debug.localDomains
        .map((d) => (typeof d === "string" ? d.trim() : ""))
        .filter(Boolean)
    : [];
  const pickedSourceDomain =
    typeof debug?.pickedSourceDomain === "string"
      ? debug.pickedSourceDomain
      : "";

  const localDomainsLabel = localDomains.slice(0, 8).join(", ");

  const pickedMainSubjectRaw =
    typeof aiHints?.mainSubject === "string"
      ? aiHints.mainSubject
      : typeof safeSources?.[0]?.mainSubject === "string"
        ? safeSources[0].mainSubject
        : "";
  const pickedMainSubject = pickedMainSubjectRaw.trim();

  const targeting = survey?.targetDemographics || {};
  const ageRanges = Array.isArray(targeting?.ageRanges)
    ? targeting.ageRanges
    : [];
  const political = Array.isArray(targeting?.political)
    ? targeting.political
    : [];
  const interests = Array.isArray(targeting?.interests)
    ? targeting.interests
    : [];
  const regions = Array.isArray(targeting?.regions) ? targeting.regions : [];
  const occupation =
    typeof targeting?.occupation === "string" ? targeting.occupation : "";

  const pills = useMemo(() => {
    const items = [];
    ageRanges.forEach((v) => items.push({ key: `age-${v}`, label: v }));
    political.forEach((v) => items.push({ key: `pol-${v}`, label: v }));
    regions.forEach((v) => items.push({ key: `reg-${v}`, label: v }));
    interests
      .slice(0, 6)
      .forEach((v) => items.push({ key: `int-${v}`, label: v }));
    if (occupation) items.push({ key: `occ-${occupation}`, label: occupation });
    return items;
  }, [ageRanges, political, regions, interests, occupation]);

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
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "800",
                color: colors.text,
              }}
            >
              Preview (AI)
            </Text>
            <Text
              style={{
                marginTop: 4,
                fontSize: 12,
                color: colors.textMuted,
              }}
            >
              You can edit anything before posting.
            </Text>
          </View>
          <TouchableOpacity onPress={onClose}>
            <X size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 18,
            paddingBottom: insets.bottom + 120,
          }}
          showsVerticalScrollIndicator={false}
        >
          {articleTitle || articleSourceName || articlePublicationDate ? (
            <>
              <SectionTitle colors={colors}>Selected article</SectionTitle>
              <TouchableOpacity
                onPress={async () => {
                  if (!articleLink) return;
                  try {
                    await Linking.openURL(articleLink);
                  } catch (e) {
                    console.error(e);
                  }
                }}
                activeOpacity={0.85}
                disabled={!articleLink}
                style={{
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                {articleTitle ? (
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 15,
                      fontWeight: "800",
                      lineHeight: 20,
                    }}
                  >
                    {articleTitle}
                  </Text>
                ) : null}

                {articleSourceName || articlePublicationDate ? (
                  <Text
                    style={{
                      marginTop: articleTitle ? 8 : 0,
                      color: colors.textMuted,
                      fontSize: 12,
                      fontWeight: "700",
                    }}
                  >
                    {`${articleSourceName || ""}${
                      articleSourceName && articlePublicationDate ? " — " : ""
                    }${articlePublicationDate || ""}`.trim()}
                  </Text>
                ) : null}

                {articleLink ? (
                  <Text
                    style={{
                      marginTop: 10,
                      color: colors.accent,
                      fontSize: 12,
                      fontWeight: "800",
                    }}
                    numberOfLines={1}
                  >
                    {articleLink}
                  </Text>
                ) : null}
              </TouchableOpacity>

              <View style={{ height: 18 }} />
            </>
          ) : null}

          <SectionTitle colors={colors}>Title</SectionTitle>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>
            {title}
          </Text>

          <View style={{ height: 18 }} />

          <SectionTitle colors={colors}>
            AI summary + best survey type
          </SectionTitle>
          {summaryText || typeText || rationaleText ? (
            <View
              style={{
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                borderRadius: 12,
                padding: 14,
              }}
            >
              {summaryText ? (
                <>
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontSize: 12,
                      fontWeight: "800",
                    }}
                  >
                    SUMMARY
                  </Text>
                  <View style={{ height: 6 }} />
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 14,
                      lineHeight: 20,
                    }}
                  >
                    {summaryText}
                  </Text>
                </>
              ) : null}

              {summaryText && (typeText || rationaleText) ? (
                <View style={{ height: 12 }} />
              ) : null}

              {typeText ? (
                <>
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontSize: 12,
                      fontWeight: "800",
                    }}
                  >
                    BEST SURVEY TYPE
                  </Text>
                  <View style={{ height: 6 }} />
                  <Pill label={typeText} colors={colors} />
                </>
              ) : null}

              {typeText && rationaleText ? (
                <View style={{ height: 10 }} />
              ) : null}

              {rationaleText ? (
                <Text
                  style={{
                    marginTop: typeText ? 0 : 8,
                    color: colors.textMuted,
                    fontSize: 12,
                    lineHeight: 16,
                  }}
                >
                  {rationaleText}
                </Text>
              ) : null}
            </View>
          ) : (
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              No analysis was returned for this generation.
            </Text>
          )}

          <View style={{ height: 18 }} />

          <SectionTitle colors={colors}>AI picks</SectionTitle>
          {pickedMainSubject || wantsLocalSources ? (
            <View
              style={{
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                borderRadius: 12,
                padding: 14,
              }}
            >
              {pickedMainSubject ? (
                <>
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontSize: 12,
                      fontWeight: "800",
                    }}
                  >
                    MAIN SUBJECT
                  </Text>
                  <View style={{ height: 6 }} />
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 14,
                      fontWeight: "700",
                      lineHeight: 20,
                    }}
                  >
                    {pickedMainSubject}
                  </Text>
                </>
              ) : null}

              {wantsLocalSources ? (
                <>
                  <View style={{ height: 12 }} />
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontSize: 12,
                      fontWeight: "800",
                    }}
                  >
                    LOCAL OUTLETS (DEBUG)
                  </Text>
                  <View style={{ height: 6 }} />
                  <Text
                    style={{
                      color: colors.textMuted,
                      fontSize: 12,
                      lineHeight: 16,
                    }}
                  >
                    {localDomainsLabel
                      ? `Top outlets: ${localDomainsLabel}`
                      : "No local outlet domains found (fell back to general sources)."}
                  </Text>
                  {pickedSourceDomain ? (
                    <Text
                      style={{
                        marginTop: 6,
                        color: colors.textMuted,
                        fontSize: 12,
                        lineHeight: 16,
                      }}
                    >
                      Picked: {pickedSourceDomain}
                    </Text>
                  ) : null}
                </>
              ) : null}
            </View>
          ) : (
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              No subject was picked for this generation.
            </Text>
          )}

          <View style={{ height: 18 }} />

          <SectionTitle colors={colors}>
            Target audience (suggested)
          </SectionTitle>
          {pills.length === 0 ? (
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              No targeting suggested (will go to everyone).
            </Text>
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {pills.map((p) => (
                <Pill key={p.key} label={p.label} colors={colors} />
              ))}
            </View>
          )}

          <View style={{ height: 18 }} />

          <SectionTitle colors={colors}>Questions</SectionTitle>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: 12,
              marginBottom: 10,
              lineHeight: 16,
            }}
          >
            Note: when you post, we'll automatically add an "Are you aware of
            this story?" yes/no gate first.
          </Text>
          {questions.map((q, idx) => {
            const qText = typeof q?.text === "string" ? q.text : "";
            const options = Array.isArray(q?.options) ? q.options : [];
            const spicy = spiceLabel(q?.spicyScore);
            const sourcesLabel = sourceIndexesLabel(q?.sourceIndexes);

            return (
              <View
                key={`q-${idx}`}
                style={{
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 12,
                    marginBottom: 10,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 15,
                        fontWeight: "700",
                      }}
                    >
                      {idx + 1}. {qText}
                    </Text>
                    <Text
                      style={{
                        marginTop: 6,
                        color: colors.textMuted,
                        fontSize: 12,
                        fontWeight: "700",
                      }}
                    >
                      Sources: {sourcesLabel}
                    </Text>
                  </View>

                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: colors.background,
                      borderWidth: 1,
                      borderColor: colors.borderLight,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.textMuted,
                        fontSize: 12,
                        fontWeight: "800",
                      }}
                    >
                      {spicy}
                    </Text>
                  </View>
                </View>

                {options.map((opt, oIdx) => {
                  const label = typeof opt === "string" ? opt : "";
                  return (
                    <Text
                      key={`q-${idx}-o-${oIdx}`}
                      style={{
                        color: colors.textMuted,
                        fontSize: 13,
                        lineHeight: 18,
                        marginBottom: 6,
                      }}
                    >
                      • {label}
                    </Text>
                  );
                })}
              </View>
            );
          })}

          <View style={{ height: 6 }} />

          <SectionTitle colors={colors}>Sources</SectionTitle>
          {safeSources.length === 0 ? (
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              No sources returned.
            </Text>
          ) : (
            safeSources.map((s, idx) => {
              const sTitle = typeof s?.title === "string" ? s.title : "";
              const sLink = typeof s?.link === "string" ? s.link : "";
              const sSnippet = typeof s?.snippet === "string" ? s.snippet : "";
              const canOpen = !!sLink;

              const handleOpen = async () => {
                if (!canOpen) return;
                try {
                  await Linking.openURL(sLink);
                } catch (e) {
                  console.error(e);
                }
              };

              return (
                <TouchableOpacity
                  key={`src-${idx}`}
                  onPress={handleOpen}
                  activeOpacity={0.8}
                  disabled={!canOpen}
                  style={{
                    backgroundColor: colors.cardBackground,
                    borderWidth: 1,
                    borderColor: colors.cardBorder,
                    borderRadius: 12,
                    padding: 14,
                    marginBottom: 10,
                  }}
                >
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 14,
                      fontWeight: "700",
                      marginBottom: 6,
                    }}
                  >
                    {sTitle || `Source ${idx + 1}`}
                  </Text>
                  {sSnippet ? (
                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                      {sSnippet}
                    </Text>
                  ) : null}
                  {sLink ? (
                    <Text
                      style={{
                        marginTop: 8,
                        color: colors.accent,
                        fontSize: 12,
                        fontWeight: "700",
                      }}
                      numberOfLines={1}
                    >
                      {sLink}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>

        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: insets.bottom + 16,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.background,
            flexDirection: "row",
            gap: 10,
          }}
        >
          <TouchableOpacity
            onPress={onRegenerate}
            activeOpacity={0.8}
            style={{
              flex: 1,
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor: colors.borderInput,
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <Text style={{ color: colors.text, fontWeight: "800" }}>
              Regenerate
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onUse}
            activeOpacity={0.8}
            style={{
              flex: 1,
              backgroundColor: colors.accent,
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "900" }}>Use this</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

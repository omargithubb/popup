import { Alert } from "react-native";

export function validateSurveyForm(title, description, questions) {
  if (!title.trim() || !description.trim()) {
    Alert.alert("Error", "Please enter title and description");
    return false;
  }

  if (questions.length === 0) {
    Alert.alert("Error", "Please add at least one question");
    return false;
  }

  for (let i = 0; i < questions.length; i++) {
    if (!questions[i].text.trim()) {
      Alert.alert("Error", `Question ${i + 1} text is required`);
      return false;
    }
    if (questions[i].options.filter((o) => o.trim()).length < 2) {
      Alert.alert("Error", `Question ${i + 1} needs at least 2 options`);
      return false;
    }
  }

  return true;
}

export function buildSurveyPayload(
  title,
  description,
  questions,
  expiresInHours,
  targetDemographics,
) {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + parseInt(expiresInHours || 24));

  return {
    title,
    description,
    questions: questions.map((q) => {
      const spicyRaw = Number(q?.spicyScore);
      const spicyScore = Number.isFinite(spicyRaw)
        ? Math.min(Math.max(spicyRaw, 1), 5)
        : null;

      return {
        text: q.text,
        options: q.options.filter((o) => o.trim()),
        spicyScore,
      };
    }),
    expiresAt: expiresAt.toISOString(),
    targetDemographics,
  };
}

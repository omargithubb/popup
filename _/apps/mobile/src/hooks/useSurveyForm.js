import { useState, useMemo } from "react";

export function useSurveyForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([]);
  const [expiresInHours, setExpiresInHours] = useState("24");

  const [targetAgeRanges, setTargetAgeRanges] = useState([]);
  const [targetPolitical, setTargetPolitical] = useState([]);
  const [targetInterests, setTargetInterests] = useState([]);
  const [targetRegions, setTargetRegions] = useState([]);
  const [targetOccupation, setTargetOccupation] = useState("");

  const selectedTargetCount = useMemo(() => {
    return (
      targetAgeRanges.length +
      targetPolitical.length +
      targetInterests.length +
      targetRegions.length +
      (targetOccupation.trim() ? 1 : 0)
    );
  }, [
    targetAgeRanges.length,
    targetPolitical.length,
    targetInterests.length,
    targetRegions.length,
    targetOccupation,
  ]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { text: "", options: ["", ""], spicyScore: null },
    ]);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestionText = (index, text) => {
    const updated = [...questions];
    updated[index].text = text;
    setQuestions(updated);
  };

  const addOption = (questionIndex) => {
    const updated = [...questions];
    updated[questionIndex].options.push("");
    setQuestions(updated);
  };

  const removeOption = (questionIndex, optionIndex) => {
    const updated = [...questions];
    updated[questionIndex].options = updated[questionIndex].options.filter(
      (_, i) => i !== optionIndex,
    );
    setQuestions(updated);
  };

  const updateOption = (questionIndex, optionIndex, text) => {
    const updated = [...questions];
    updated[questionIndex].options[optionIndex] = text;
    setQuestions(updated);
  };

  const setAllQuestions = (nextQuestions) => {
    const safe = Array.isArray(nextQuestions) ? nextQuestions : [];
    // Ensure each question has at least 2 options so the UI doesn't break.
    const normalized = safe.map((q) => {
      const text = typeof q?.text === "string" ? q.text : "";
      const options = Array.isArray(q?.options) ? q.options : [];
      const paddedOptions = [...options];
      while (paddedOptions.length < 2) {
        paddedOptions.push("");
      }

      const spicyRaw = Number(q?.spicyScore);
      const spicyScore = Number.isFinite(spicyRaw)
        ? Math.min(Math.max(spicyRaw, 1), 5)
        : null;

      return { text, options: paddedOptions, spicyScore };
    });
    setQuestions(normalized);
  };

  const appendQuestions = (moreQuestions) => {
    const safe = Array.isArray(moreQuestions) ? moreQuestions : [];
    setAllQuestions([...questions, ...safe]);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setQuestions([]);
    setExpiresInHours("24");
    setTargetAgeRanges([]);
    setTargetPolitical([]);
    setTargetInterests([]);
    setTargetRegions([]);
    setTargetOccupation("");
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    questions,
    expiresInHours,
    setExpiresInHours,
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
    selectedTargetCount,
    addQuestion,
    removeQuestion,
    updateQuestionText,
    addOption,
    removeOption,
    updateOption,
    setAllQuestions,
    appendQuestions,
    resetForm,
  };
}

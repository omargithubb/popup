import React from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Trash2, X, Plus } from "lucide-react-native";

export function QuestionsList({
  questions,
  updateQuestionText,
  removeQuestion,
  updateOption,
  removeOption,
  addOption,
  addQuestion,
  colors,
}) {
  return (
    <>
      <Text
        style={{
          fontSize: 18,
          fontWeight: "600",
          color: colors.text,
          marginBottom: 16,
        }}
      >
        Questions
      </Text>

      {questions.map((question, qIndex) => (
        <View
          key={qIndex}
          style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 16,
            padding: 16,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.cardBorder,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: "600",
                color: colors.text,
              }}
            >
              Question {qIndex + 1}
            </Text>
            <TouchableOpacity onPress={() => removeQuestion(qIndex)}>
              <Trash2 size={18} color={colors.accent} />
            </TouchableOpacity>
          </View>

          <TextInput
            style={{
              backgroundColor: colors.background,
              borderWidth: 1,
              borderColor: colors.borderLight,
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              fontSize: 14,
              color: colors.text,
              marginBottom: 12,
            }}
            placeholder="Question text"
            placeholderTextColor={colors.placeholder}
            value={question.text}
            onChangeText={(text) => updateQuestionText(qIndex, text)}
          />

          {question.options.map((option, oIndex) => (
            <View
              key={oIndex}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <TextInput
                style={{
                  flex: 1,
                  backgroundColor: colors.background,
                  borderWidth: 1,
                  borderColor: colors.borderLight,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  fontSize: 14,
                  color: colors.text,
                }}
                placeholder={`Option ${oIndex + 1}`}
                placeholderTextColor={colors.placeholder}
                value={option}
                onChangeText={(text) => updateOption(qIndex, oIndex, text)}
              />
              {question.options.length > 2 && (
                <TouchableOpacity
                  style={{ marginLeft: 8 }}
                  onPress={() => removeOption(qIndex, oIndex)}
                >
                  <X size={18} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          ))}

          <TouchableOpacity
            style={{ paddingVertical: 8, alignItems: "center" }}
            onPress={() => addOption(qIndex)}
          >
            <Text
              style={{
                fontSize: 13,
                color: colors.accent,
                fontWeight: "500",
              }}
            >
              + Add Option
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity
        style={{
          backgroundColor: colors.cardBackground,
          borderWidth: 2,
          borderColor: colors.borderDashed,
          borderStyle: "dashed",
          borderRadius: 16,
          paddingVertical: 20,
          alignItems: "center",
          marginBottom: 32,
        }}
        activeOpacity={0.7}
        onPress={addQuestion}
      >
        <Plus size={24} color={colors.accent} />
        <Text
          style={{
            fontSize: 15,
            color: colors.accent,
            marginTop: 8,
            fontWeight: "500",
          }}
        >
          Add Question
        </Text>
      </TouchableOpacity>
    </>
  );
}

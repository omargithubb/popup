import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Save,
  MapPin,
  Calendar,
  Briefcase,
  Flag,
  User,
  X,
  ChevronRight,
} from "lucide-react-native";
import { useTheme } from "@/hooks/useTheme";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchWithSession } from "@/utils/session";
import { useRouter } from "expo-router";
import { useAuth } from "@/utils/auth/useAuth";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors, colorScheme } = useTheme();
  const queryClient = useQueryClient();
  const router = useRouter();

  const { isReady: authReady, auth, signIn, signUp, signOut } = useAuth();
  const signedInEmail =
    typeof auth?.user?.email === "string" ? auth.user.email : null;
  const isSignedIn = authReady ? !!auth : false;

  const [ageRange, setAgeRange] = useState("");
  const [gender, setGender] = useState("");
  const [locationCity, setLocationCity] = useState("");
  const [locationState, setLocationState] = useState("");
  const [locationCountry, setLocationCountry] = useState("");
  const [occupation, setOccupation] = useState("");
  const [politicalAffiliation, setPoliticalAffiliation] = useState("");

  const [preservedInterests, setPreservedInterests] = useState("");

  const SURVEY_TOPICS = [
    "politics",
    "sports",
    "tech",
    "entertainment",
    "education",
    "business",
    "finance",
    "social issues",
    "environment",
    "gaming",
    "lifestyle",
  ];
  const [preferredTopics, setPreferredTopics] = useState([]);
  const [showTopicsModal, setShowTopicsModal] = useState(false);

  const { data: demographics } = useQuery({
    queryKey: ["demographics"],
    queryFn: async () => {
      const response = await fetchWithSession("/api/demographics");
      if (!response.ok) {
        throw new Error("Failed to fetch demographics");
      }
      const data = await response.json();
      setAgeRange(data.ageRange || "");
      setGender(data.gender || "");
      setLocationCity(data.city || "");
      setLocationState(data.state || "");
      setLocationCountry(data.country || "");
      setOccupation(data.occupation || "");
      setPoliticalAffiliation(data.politicalAffiliation || "");

      if (typeof data.interests === "string") {
        setPreservedInterests(data.interests);
      } else {
        setPreservedInterests("");
      }

      if (data.preferredTopics) {
        try {
          const parsed = JSON.parse(data.preferredTopics);
          const arr = Array.isArray(parsed) ? parsed : [];
          const normalized = arr
            .map((t) => String(t).trim().toLowerCase())
            .filter((t) => SURVEY_TOPICS.includes(t));
          setPreferredTopics(normalized);
        } catch {
          const normalized = String(data.preferredTopics)
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter((t) => SURVEY_TOPICS.includes(t));
          setPreferredTopics(normalized);
        }
      }

      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const response = await fetchWithSession("/api/demographics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to save demographics");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["demographics"]);
      Alert.alert("Success", "Your profile has been updated");
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to save your profile");
      console.error(error);
    },
  });

  const handleSave = () => {
    if (!demographics) {
      Alert.alert(
        "Loading",
        "Your profile is still loading. Please try again.",
      );
      return;
    }

    if (preferredTopics.length < 3) {
      Alert.alert(
        "Pick at least 3",
        "Please choose at least 3 survey topics so we can tailor what you see.",
      );
      return;
    }

    const city = typeof locationCity === "string" ? locationCity.trim() : "";
    const state = typeof locationState === "string" ? locationState.trim() : "";
    const country =
      typeof locationCountry === "string" ? locationCountry.trim() : "";
    const location = [city, state, country].filter(Boolean).join(", ");

    saveMutation.mutate({
      ageRange,
      gender,
      location,
      city,
      state,
      country,
      occupation,
      politicalAffiliation,
      interests: preservedInterests,
      preferredTopics: JSON.stringify(preferredTopics),
    });
  };

  const togglePreferredTopic = (topic) => {
    const t = String(topic).trim().toLowerCase();
    if (preferredTopics.includes(t)) {
      setPreferredTopics(preferredTopics.filter((x) => x !== t));
    } else {
      setPreferredTopics([...preferredTopics, t]);
    }
  };

  const ageRanges = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
  const genderOptions = [
    "Female",
    "Male",
    "Non-binary",
    "Prefer not to say",
    "Other",
  ];
  const politicalOptions = [
    "Republican",
    "Democrat",
    "Third Party",
    "Independent",
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: colors.background,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "700",
            color: colors.text,
            marginBottom: 4,
          }}
        >
          Profile
        </Text>
        <Text
          style={{
            fontSize: 15,
            color: colors.textSecondary,
          }}
        >
          Anonymous demographics for better insights
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 90,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Sign in / Sign out */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              backgroundColor: colors.cardBackground,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              padding: 16,
            }}
          >
            <Text
              style={{ fontSize: 14, fontWeight: "700", color: colors.text }}
            >
              Account
            </Text>
            <View style={{ height: 8 }} />

            {!authReady ? (
              <Text style={{ fontSize: 13, color: colors.textMuted }}>
                Loading sign-in…
              </Text>
            ) : isSignedIn ? (
              <>
                <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                  Signed in{signedInEmail ? ` as ${signedInEmail}` : ""}.
                </Text>
                <View style={{ height: 12 }} />
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => signOut()}
                  style={{
                    backgroundColor: colors.border,
                    borderRadius: 12,
                    paddingVertical: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 14,
                      fontWeight: "700",
                    }}
                  >
                    Sign out
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.textSecondary,
                    lineHeight: 18,
                  }}
                >
                  Sign in to use admin tools (like AI survey generation).
                </Text>
                <View style={{ height: 12 }} />
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => signIn()}
                    style={{
                      flex: 1,
                      backgroundColor: colors.accent,
                      borderRadius: 12,
                      paddingVertical: 12,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 14,
                        fontWeight: "700",
                      }}
                    >
                      Sign in
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => signUp()}
                    style={{
                      flex: 1,
                      backgroundColor: colors.cardBackground,
                      borderRadius: 12,
                      paddingVertical: 12,
                      alignItems: "center",
                      borderWidth: 1,
                      borderColor: colors.borderLight,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 14,
                        fontWeight: "700",
                      }}
                    >
                      Sign up
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Age Range */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Calendar size={18} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
                marginLeft: 8,
              }}
            >
              Age Range
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {ageRanges.map((range) => (
              <TouchableOpacity
                key={range}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor:
                    ageRange === range ? colors.accent : colors.cardBackground,
                  borderWidth: 1,
                  borderColor:
                    ageRange === range ? colors.accent : colors.borderLight,
                }}
                activeOpacity={0.7}
                onPress={() => setAgeRange(range)}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: ageRange === range ? "white" : colors.text,
                  }}
                >
                  {range}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Gender */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <User size={18} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
                marginLeft: 8,
              }}
            >
              Gender
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {genderOptions.map((option) => (
              <TouchableOpacity
                key={option}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor:
                    gender === option ? colors.accent : colors.cardBackground,
                  borderWidth: 1,
                  borderColor:
                    gender === option ? colors.accent : colors.borderLight,
                }}
                activeOpacity={0.7}
                onPress={() => setGender(option)}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: gender === option ? "white" : colors.text,
                  }}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Political Affiliation */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Flag size={18} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
                marginLeft: 8,
              }}
            >
              Political Affiliation
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {politicalOptions.map((option) => (
              <TouchableOpacity
                key={option}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor:
                    politicalAffiliation === option
                      ? colors.accent
                      : colors.cardBackground,
                  borderWidth: 1,
                  borderColor:
                    politicalAffiliation === option
                      ? colors.accent
                      : colors.borderLight,
                }}
                activeOpacity={0.7}
                onPress={() => setPoliticalAffiliation(option)}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color:
                      politicalAffiliation === option ? "white" : colors.text,
                  }}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Location */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <MapPin size={18} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
                marginLeft: 8,
              }}
            >
              Location
            </Text>
          </View>
          <View style={{ gap: 10 }}>
            <TextInput
              style={{
                backgroundColor: colors.cardBackground,
                borderWidth: 1,
                borderColor: colors.borderInput,
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 14,
                fontSize: 15,
                color: colors.text,
              }}
              placeholder="City (e.g. Austin)"
              placeholderTextColor={colors.placeholder}
              value={locationCity}
              onChangeText={setLocationCity}
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TextInput
                style={{
                  flex: 1,
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.borderInput,
                  borderRadius: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 15,
                  color: colors.text,
                }}
                placeholder="State/Region (e.g. TX)"
                placeholderTextColor={colors.placeholder}
                value={locationState}
                onChangeText={setLocationState}
                autoCapitalize="characters"
              />
              <TextInput
                style={{
                  flex: 1,
                  backgroundColor: colors.cardBackground,
                  borderWidth: 1,
                  borderColor: colors.borderInput,
                  borderRadius: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 15,
                  color: colors.text,
                }}
                placeholder="Country (e.g. United States)"
                placeholderTextColor={colors.placeholder}
                value={locationCountry}
                onChangeText={setLocationCountry}
              />
            </View>
            <Text
              style={{
                fontSize: 12,
                color: colors.textMuted,
                lineHeight: 16,
              }}
            >
              We use this to show you local and state surveys.
            </Text>
          </View>
        </View>

        {/* Occupation */}
        <View style={{ marginBottom: 24 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Briefcase size={18} color={colors.textSecondary} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
                marginLeft: 8,
              }}
            >
              Occupation
            </Text>
          </View>
          <TextInput
            style={{
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor: colors.borderInput,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 15,
              color: colors.text,
            }}
            placeholder="Your profession"
            placeholderTextColor={colors.placeholder}
            value={occupation}
            onChangeText={setOccupation}
          />
        </View>

        {/* Survey Topics */}
        <View style={{ marginBottom: 32 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: colors.text,
              }}
            >
              My interests
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: colors.textMuted,
                marginLeft: 10,
              }}
            >
              ({preferredTopics.length} selected • min 3)
            </Text>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: colors.cardBackground,
              borderWidth: 1,
              borderColor:
                preferredTopics.length >= 3
                  ? colors.borderInput
                  : colors.accent,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 14,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
            activeOpacity={0.7}
            onPress={() => setShowTopicsModal(true)}
          >
            <Text
              style={{
                fontSize: 15,
                color:
                  preferredTopics.length > 0 ? colors.text : colors.placeholder,
              }}
            >
              {preferredTopics.length > 0
                ? preferredTopics.map((t) => t).join(", ")
                : "Choose interests"}
            </Text>
            <ChevronRight size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <Text
            style={{
              fontSize: 12,
              color: colors.textMuted,
              marginTop: 8,
              lineHeight: 16,
            }}
          >
            We’ll prioritize these — but we’ll still show high-spice surveys
            even if they’re outside your picks.
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={{
            backgroundColor: colors.accent,
            borderRadius: 16,
            paddingVertical: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
          activeOpacity={0.8}
          onPress={handleSave}
          disabled={saveMutation.isPending}
        >
          <Save size={20} color="white" />
          <Text
            style={{
              color: "white",
              fontSize: 16,
              fontWeight: "600",
              marginLeft: 8,
            }}
          >
            {saveMutation.isPending ? "Saving..." : "Save Profile"}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Topics Modal */}
      <Modal
        visible={showTopicsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowTopicsModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <View
            style={{
              paddingTop: insets.top + 20,
              paddingHorizontal: 20,
              paddingBottom: 20,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text
                style={{ fontSize: 24, fontWeight: "700", color: colors.text }}
              >
                My interests
              </Text>
              <Text
                style={{
                  marginTop: 4,
                  fontSize: 12,
                  color: colors.textMuted,
                }}
              >
                Select at least 3.
              </Text>
            </View>
            <TouchableOpacity onPress={() => setShowTopicsModal(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: insets.bottom + 24,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {SURVEY_TOPICS.map((t) => {
                const selected = preferredTopics.includes(t);
                return (
                  <TouchableOpacity
                    key={t}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 999,
                      backgroundColor: selected
                        ? colors.accent + "20"
                        : colors.cardBackground,
                      borderWidth: 1,
                      borderColor: selected
                        ? colors.accent
                        : colors.borderLight,
                    }}
                    activeOpacity={0.7}
                    onPress={() => togglePreferredTopic(t)}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: selected ? "700" : "500",
                        color: selected ? colors.accent : colors.text,
                        textTransform: "capitalize",
                      }}
                    >
                      {t}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ height: 16 }} />

            <TouchableOpacity
              style={{
                backgroundColor:
                  preferredTopics.length >= 3 ? colors.accent : colors.border,
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: "center",
                opacity: preferredTopics.length >= 3 ? 1 : 0.6,
              }}
              activeOpacity={0.8}
              disabled={preferredTopics.length < 3}
              onPress={() => setShowTopicsModal(false)}
            >
              <Text
                style={{
                  color:
                    preferredTopics.length >= 3 ? "white" : colors.textMuted,
                  fontSize: 16,
                  fontWeight: "700",
                }}
              >
                Done
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

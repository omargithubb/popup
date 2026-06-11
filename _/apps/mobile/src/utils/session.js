import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { authKey } from "@/utils/auth/store";

const SESSION_KEY = "@popup_session_id";

export async function getSessionId() {
  try {
    let sessionId = await AsyncStorage.getItem(SESSION_KEY);

    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem(SESSION_KEY, sessionId);
    }

    return sessionId;
  } catch (error) {
    console.error("Error getting session ID:", error);
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export async function clearSessionId() {
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error("Error clearing session ID:", error);
  }
}

// Utility to add session header to fetch requests
export async function fetchWithSession(url, options = {}) {
  const sessionId = await getSessionId();

  let jwt = null;
  try {
    const stored = await SecureStore.getItemAsync(authKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      const maybeJwt = typeof parsed?.jwt === "string" ? parsed.jwt : "";
      jwt = maybeJwt.trim() ? maybeJwt.trim() : null;
    }
  } catch (error) {
    // SecureStore may not be available in some environments; ignore.
  }

  const headers = {
    ...options.headers,
    "x-session-id": sessionId,
    ...(jwt && !options?.headers?.Authorization
      ? { Authorization: `Bearer ${jwt}` }
      : null),
  };

  return fetch(url, {
    ...options,
    headers,
  });
}

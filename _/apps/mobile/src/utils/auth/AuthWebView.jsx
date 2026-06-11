import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { WebView } from "react-native-webview";
import { useAuthStore } from "./store";

const callbackUrl = "/api/auth/token";
const callbackQueryString = `callbackUrl=${callbackUrl}`;

/**
 * This renders a WebView for authentication and handles both web and native platforms.
 */
export const AuthWebView = ({ mode, proxyURL, baseURL }) => {
  const [currentURI, setURI] = useState(
    `${baseURL}/account/${mode}?${callbackQueryString}`,
  );
  const { auth, setAuth, isReady } = useAuthStore();
  const isAuthenticated = isReady ? !!auth : null;
  const iframeRef = useRef(null);

  // Prevent double token exchanges if the WebView hits /api/auth/token more than once.
  const tokenExchangeRef = useRef({ inFlight: false });

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }
    if (isAuthenticated) {
      router.back();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      return;
    }
    setURI(`${baseURL}/account/${mode}?${callbackQueryString}`);
  }, [mode, baseURL, isAuthenticated]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.addEventListener) {
      return;
    }

    const allowedOrigins = (() => {
      const list = [];
      try {
        if (proxyURL) list.push(new URL(proxyURL).origin);
      } catch {
        // ignore
      }
      try {
        if (baseURL) list.push(new URL(baseURL).origin);
      } catch {
        // ignore
      }
      return list;
    })();

    const handleMessage = (event) => {
      // Verify the origin for security
      if (allowedOrigins.length > 0 && !allowedOrigins.includes(event.origin)) {
        return;
      }

      let payload = event?.data;
      if (!payload) {
        return;
      }

      // Some environments send stringified JSON.
      if (typeof payload === "string") {
        try {
          payload = JSON.parse(payload);
        } catch {
          return;
        }
      }

      if (payload?.type === "AUTH_SUCCESS") {
        setAuth({
          jwt: payload.jwt,
          user: payload.user,
        });
      } else if (payload?.type === "AUTH_ERROR") {
        console.error("Auth error:", payload.error);
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [setAuth, proxyURL, baseURL]);

  if (Platform.OS === "web") {
    const handleIframeError = () => {
      console.error("Failed to load auth iframe");
    };

    return (
      <iframe
        ref={iframeRef}
        title="Authentication"
        src={`${proxyURL || baseURL}/account/${mode}?callbackUrl=/api/auth/expo-web-success`}
        style={{ width: "100%", height: "100%", border: "none" }}
        onError={handleIframeError}
      />
    );
  }

  const exchangeToken = async (tokenUrl) => {
    if (tokenExchangeRef.current.inFlight) {
      return;
    }
    tokenExchangeRef.current.inFlight = true;

    try {
      const headers = {};
      // These headers help Anything route the request correctly in some environments.
      if (process.env.EXPO_PUBLIC_PROJECT_GROUP_ID) {
        headers["x-createxyz-project-group-id"] =
          process.env.EXPO_PUBLIC_PROJECT_GROUP_ID;
      }
      if (process.env.EXPO_PUBLIC_HOST) {
        headers.host = process.env.EXPO_PUBLIC_HOST;
        headers["x-forwarded-host"] = process.env.EXPO_PUBLIC_HOST;
        headers["x-createxyz-host"] = process.env.EXPO_PUBLIC_HOST;
      }

      const response = await fetch(tokenUrl, { headers });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Token exchange failed: [${response.status}] ${response.statusText}: ${text}`,
        );
      }

      const data = await response.json();
      if (data?.jwt) {
        setAuth({ jwt: data.jwt, user: data.user });
      } else {
        throw new Error("Token exchange did not return a jwt");
      }
    } catch (e) {
      console.error(e);
    } finally {
      tokenExchangeRef.current.inFlight = false;
    }
  };

  return (
    <WebView
      sharedCookiesEnabled
      source={{
        uri: currentURI,
      }}
      headers={{
        "x-createxyz-project-group-id":
          process.env.EXPO_PUBLIC_PROJECT_GROUP_ID,
        host: process.env.EXPO_PUBLIC_HOST,
        "x-forwarded-host": process.env.EXPO_PUBLIC_HOST,
        "x-createxyz-host": process.env.EXPO_PUBLIC_HOST,
      }}
      onShouldStartLoadWithRequest={(request) => {
        // IMPORTANT: handle /api/auth/token even when query params are present.
        try {
          const urlObj = new URL(request.url);
          const baseOrigin = new URL(baseURL).origin;

          // Allow external domains (e.g. Google OAuth) to load normally.
          if (urlObj.origin !== baseOrigin) {
            return true;
          }

          if (urlObj.pathname === callbackUrl) {
            // Always exchange against the canonical token URL so cookies line up.
            exchangeToken(`${baseURL}${callbackUrl}`);
            return false;
          }

          // Allow the current URI to load.
          if (request.url === currentURI) {
            return true;
          }

          // Ensure callbackUrl is present on internal navigation.
          if (!urlObj.searchParams.get("callbackUrl")) {
            urlObj.searchParams.set("callbackUrl", callbackUrl);
          }

          setURI(urlObj.toString());
          return false;
        } catch {
          // Fallback parsing for environments without URL support.
          if (request.url.includes(`${callbackUrl}`)) {
            exchangeToken(`${baseURL}${callbackUrl}`);
            return false;
          }

          if (request.url === currentURI) return true;

          const hasParams = request.url.includes("?");
          const separator = hasParams ? "&" : "?";
          setURI(`${request.url}${separator}${callbackQueryString}`);
          return false;
        }
      }}
      style={{ flex: 1 }}
    />
  );
};

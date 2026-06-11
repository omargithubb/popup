// import React, { useEffect, useRef, useState } from "react";
// import { Modal, View } from "react-native";
// import { create } from "zustand";
// import { useCallback, useMemo } from "react";
// import { AuthWebView } from "./AuthWebView";
// import { useAuthStore, useAuthModal } from "./store";

// /**
//  * This component renders a modal for authentication purposes.
//  * To show it programmatically, you should either use the `useRequireAuth` hook or the `useAuthModal` hook.
//  *
//  * @example
//  * ```js
//  * import { useAuthModal } from '@/utils/useAuthModal';
//  * function MyComponent() {
//  * const { open } = useAuthModal();
//  * return <Button title="Login" onPress={() => open({ mode: 'signin' })} />;
//  * }
//  * ```
//  *
//  * @example
//  * ```js
//  * import { useRequireAuth } from '@/utils/useAuth';
//  * function MyComponent() {
//  *   // automatically opens the auth modal if the user is not authenticated
//  *   useRequireAuth();
//  *   return <Text>Protected Content</Text>;
//  * }
//  *
//  */
// export const AuthModal = () => {
//   const { isOpen, mode } = useAuthModal();
//   const { auth } = useAuthStore();
//     console.log('AuthModal render — isOpen:', isOpen, 'auth:', !!auth);


//   const snapPoints = useMemo(() => ["100%"], []);
//   const proxyURL = process.env.EXPO_PUBLIC_PROXY_BASE_URL;
//   const baseURL = process.env.EXPO_PUBLIC_BASE_URL;
//   if (!proxyURL && !baseURL) {
//     return null;
//   }

//   return (
//     <Modal visible={isOpen && !auth} transparent={true} animationType="slide">
//       <View
//         style={{
//           position: "absolute",
//           bottom: 0,
//           left: 0,
//           right: 0,
//           height: "100%",
//           width: "100%",
//           backgroundColor: "#fff",
//           padding: 0,
//         }}
//       >
//         <AuthWebView mode={mode} proxyURL={proxyURL} baseURL={baseURL} />
//       </View>
//     </Modal>
//   );
// };

// export default useAuthModal;

import React from "react";
import ReactDOM from "react-dom";
import { Modal, View, Text, TouchableOpacity, Platform } from "react-native";
import { AuthWebView } from "./AuthWebView";
import { useAuthStore, useAuthModal } from "./store";

export const AuthModal = () => {
  const { isOpen, mode, close } = useAuthModal();
  const { auth } = useAuthStore();

  const proxyURL = process.env.EXPO_PUBLIC_PROXY_BASE_URL;
  const baseURL = process.env.EXPO_PUBLIC_BASE_URL;

  if (!baseURL && !proxyURL) return null;
  if (!isOpen || !!auth) return null;

  if (Platform.OS === "web") {
    const overlay = (
      <div style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "#ffffff",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
      }}>
        <div style={{
          padding: "12px 16px",
          textAlign: "right",
          borderBottom: "1px solid #eee",
        }}>
          <button onClick={close} style={{
            background: "none", border: "none",
            fontSize: 20, cursor: "pointer", color: "#666",
          }}>
            ✕
          </button>
        </div>
        <div style={{ flex: 1, overflow: "hidden" }}>
          <AuthWebView mode={mode} proxyURL={proxyURL} baseURL={baseURL} />
        </div>
      </div>
    );

    return ReactDOM.createPortal(overlay, document.body);
  }

  return (
    <Modal visible={true} transparent={false} animationType="slide">
      <View style={{ flex: 1, backgroundColor: "#fff" }}>
        <TouchableOpacity onPress={close}
          style={{ padding: 16, alignItems: "flex-end" }}>
          <Text style={{ fontSize: 16, color: "#666" }}>✕ Close</Text>
        </TouchableOpacity>
        <AuthWebView mode={mode} proxyURL={proxyURL} baseURL={baseURL} />
      </View>
    </Modal>
  );
};

export default useAuthModal;
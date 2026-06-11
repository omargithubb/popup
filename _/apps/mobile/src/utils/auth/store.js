// import { create } from 'zustand';
// import * as SecureStore from 'expo-secure-store';

// export const authKey = `${process.env.EXPO_PUBLIC_PROJECT_GROUP_ID}-jwt`;

// /**
//  * This store manages the authentication state of the application.
//  */
// export const useAuthStore = create((set) => ({
//   isReady: false,
//   auth: null,
//   setAuth: (auth) => {
//     if (auth) {
//       SecureStore.setItemAsync(authKey, JSON.stringify(auth));
//     } else {
//       SecureStore.deleteItemAsync(authKey);
//     }
//     set({ auth });
//   },
// }));

// /**
//  * This store manages the state of the authentication modal.
//  */
// export const useAuthModal = create((set) => ({
//   isOpen: false,
//   mode: 'signup',
//   open: (options) => set({ isOpen: true, mode: options?.mode || 'signup' }),
//   close: () => set({ isOpen: false }),
// }));

import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const authKey = `${process.env.EXPO_PUBLIC_PROJECT_GROUP_ID}-jwt`;

const saveAuth = async (auth) => {
  if (Platform.OS === 'web') {
    if (auth) localStorage.setItem(authKey, JSON.stringify(auth));
    else localStorage.removeItem(authKey);
  } else {
    if (auth) await SecureStore.setItemAsync(authKey, JSON.stringify(auth));
    else await SecureStore.deleteItemAsync(authKey);
  }
};

export const useAuthStore = create((set) => ({
  isReady: false,
  auth: null,
  setAuth: (auth) => {
    saveAuth(auth);
    set({ auth });
  },
}));

export const useAuthModal = create((set) => ({
  isOpen: false,
  mode: 'signup',
  open: (options) => set({ isOpen: true, mode: options?.mode || 'signup' }),
  close: () => set({ isOpen: false }),
}));
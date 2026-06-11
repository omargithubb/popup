# Pop Up

A real-time public opinion polling app built with React Native and Expo.

---

## Prerequisites

Make sure you have the following installed before getting started:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

## API Key Setup

This app uses the Google Gemini API for AI poll generation. You can get a free API key.

1. Go to [https://aistudio.google.com](https://aistudio.google.com) and sign in with your Google account
2. Click **Get API key** in the left sidebar
3. Click **Create API key** and copy the key that gets generated

## Environment Setup

Navigate to the mobile app folder:

```bash
cd _/apps/mobile
```

Create a `.env.local` file in that folder:

```bash
vim .env.local
```

Add the following lines:

```
EXPO_PUBLIC_BASE_URL=http://localhost:3001
EXPO_PUBLIC_HOST=localhost:3001
EXPO_PUBLIC_PROJECT_GROUP_ID=demo
GEMINI_API_KEY=your_gemini_key_here
```

Replace `your_gemini_key_here` with the key you copied from Google AI Studio. Save the file with `Shift+;` + `wq` -> Enter.

## Install Dependencies

From the mobile app folder, install the npm packages:

```bash
npm install
```

## Running the App

You need two terminal windows open at the same time — one for the mock server and one for Expo.

**Terminal 1 — Start the mock server:**

Navigate to wherever you placed `server.js` and run:

```bash
GEMINI_API_KEY=your_gemini_key_here node server.js
```

You should see:

```
Mock server running at http://localhost:3001
Gemini AI enabled (key: AIzaSy...)
```

**Terminal 2 — Start the Expo app:**

From the mobile app folder:

```bash
npx expo start --clear
```

Once it loads, press `w` to open the app in your browser, or scan the QR code with the Expo Go app on your phone.

## Notes

- The mock server stores everything in memory, so data resets every time you restart it
- The Gemini free tier allows roughly 15 requests per minute — avoid clicking generate repeatedly in quick succession or you may get a temporary rate limit error
- If Gemini returns a service unavailable error, wait a moment and try again

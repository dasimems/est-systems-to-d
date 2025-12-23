# To-Do App

A React Native to-do application built with Expo, featuring voice-to-task creation using AI.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher recommended)
- **npm** or **yarn**
- **Expo CLI** (optional, but recommended)
- **iOS Simulator** (for iOS development on macOS) or **Android Studio** (for Android development)
- **Xcode** (for iOS development on macOS)
- **Android Studio** (for Android development)

## Installation

1. **Clone the repository** (if applicable):
   ```bash
   git clone <repository-url>
   cd to-do-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Install iOS dependencies** (macOS only):
   ```bash
   cd ios && pod install && cd ..
   ```

## Environment Setup

Create a `.env` file in the root directory with your OpenAI API key:

```env
EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
```

> **Note**: The AI features (voice transcription and task extraction) require a valid OpenAI API key. Without it, these features will not work.

## Running the App

### Development Mode

Start the Expo development server:

```bash
npm start
```

This will:
- Start the Metro bundler
- Open Expo DevTools in your browser
- Display a QR code for testing on physical devices

### Platform-Specific Commands

#### iOS (macOS only)

Run on iOS simulator:
```bash
npm run ios
```

Or specify a specific simulator:
```bash
npx expo run:ios --simulator="iPhone 15 Pro"
```

#### Android

Run on Android emulator or connected device:
```bash
npm run android
```

Make sure you have:
- An Android emulator running, or
- A physical Android device connected via USB with USB debugging enabled

#### Web

Run in web browser:
```bash
npm run web
```

## Testing

Run the test suite:

```bash
npm test
```

This runs Jest in watch mode. Press `a` to run all tests, or `q` to quit.

## Project Structure

```
to-do-app/
├── src/
│   ├── assets/          # Icons, styles, and static assets
│   ├── components/       # Reusable UI components
│   ├── hooks/           # Custom React hooks
│   ├── navigation/      # Navigation configuration
│   ├── screens/         # Screen components
│   ├── services/        # External service integrations (AI)
│   ├── stores/         # State management (Zustand stores)
│   └── utils/           # Utility functions and helpers
├── android/             # Android native code
├── ios/                 # iOS native code
├── App.tsx              # Root component
└── package.json         # Dependencies and scripts
```

## Key Features

- Create, update, and delete tasks
- Set due dates for tasks
- Voice-to-task creation using AI
- Cross-platform (iOS, Android, Web)
- Persistent local storage
- Modern UI with Tailwind CSS (NativeWind)

## Troubleshooting

### Metro Bundler Issues

If you encounter issues with the Metro bundler:

```bash
# Clear Metro cache
npx expo start --clear
```

### iOS Build Issues

If you have issues with iOS builds:

```bash
cd ios
pod install
cd ..
npx expo run:ios
```

### Android Build Issues

If you have issues with Android builds:

```bash
cd android
./gradlew clean
cd ..
npx expo run:android
```

### Module Resolution Issues

If you encounter module resolution errors, ensure your `tsconfig.json` path aliases are correctly configured and restart the Metro bundler.

## Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation Documentation](https://reactnavigation.org/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)


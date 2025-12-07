# DishSwap Mobile App

React Native mobile application for DishSwap - connecting dishwashers with hosts for food exchange.

## Features

- **Cross-platform**: Runs on iOS and Android
- **Authentication**: OAuth integration with backend
- **Profile Management**: Create and manage dishwasher/host profiles
- **Session Browsing**: Find and browse dishwashing opportunities
- **Real-time Updates**: Notifications and messaging
- **Location Services**: Find nearby sessions
- **Photo Upload**: Profile pictures and session photos
- **Ratings & Reviews**: Rate hosts and dishwashers

## Tech Stack

- **React Native** with Expo
- **TypeScript** for type safety
- **tRPC** for type-safe API calls
- **React Navigation** for routing
- **React Query** for data fetching
- **Expo modules** for native features

## Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- For iOS: macOS with Xcode
- For Android: Android Studio

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web
npm run web
```

## Configuration

Update the API URL in `src/constants/config.ts`:

```typescript
export const API_URL = 'YOUR_BACKEND_URL';
```

## Building for Production

### Using EAS Build (Recommended)

1. Install EAS CLI:
```bash
npm install -g eas-cli
```

2. Login to Expo:
```bash
eas login
```

3. Configure your project:
```bash
eas build:configure
```

4. Build for iOS:
```bash
eas build --platform ios
```

5. Build for Android:
```bash
eas build --platform android
```

### Local Builds

#### iOS

1. Install dependencies:
```bash
npx pod-install
```

2. Open in Xcode:
```bash
open ios/dishswapmobile.xcworkspace
```

3. Configure signing & capabilities
4. Build and archive

#### Android

1. Generate keystore:
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore dishswap.keystore -alias dishswap -keyalg RSA -keysize 2048 -validity 10000
```

2. Build APK:
```bash
cd android
./gradlew assembleRelease
```

3. Build AAB for Play Store:
```bash
./gradlew bundleRelease
```

## App Store Submission

### iOS App Store

1. **Prerequisites**:
   - Apple Developer account ($99/year)
   - App Store Connect access
   - Valid certificates and provisioning profiles

2. **Prepare App**:
   - Update version in `app.json`
   - Prepare app icons (1024x1024 for App Store)
   - Create screenshots for all required device sizes
   - Write app description and keywords

3. **Build**:
   ```bash
   eas build --platform ios --profile production
   ```

4. **Submit**:
   ```bash
   eas submit --platform ios
   ```

5. **App Store Connect**:
   - Fill in app information
   - Add screenshots
   - Set pricing
   - Submit for review

### Google Play Store

1. **Prerequisites**:
   - Google Play Developer account ($25 one-time)
   - Signed APK or AAB

2. **Prepare App**:
   - Update version in `app.json`
   - Prepare app icons and feature graphic
   - Create screenshots for phones and tablets
   - Write app description

3. **Build**:
   ```bash
   eas build --platform android --profile production
   ```

4. **Submit**:
   ```bash
   eas submit --platform android
   ```

5. **Play Console**:
   - Create app listing
   - Upload APK/AAB
   - Fill content rating questionnaire
   - Set pricing and distribution
   - Submit for review

## Project Structure

```
dishswap-mobile/
├── App.tsx                 # Main app component
├── app.json               # Expo configuration
├── eas.json               # EAS Build configuration
├── src/
│   ├── screens/           # Screen components
│   │   ├── LoginScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── BrowseSessionsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── SetupProfileScreen.tsx
│   │   ├── SessionDetailScreen.tsx
│   │   ├── CreateSessionScreen.tsx
│   │   └── NotificationsScreen.tsx
│   ├── navigation/        # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── contexts/          # React contexts
│   │   └── AuthContext.tsx
│   ├── utils/             # Utility functions
│   │   └── trpc.ts
│   └── constants/         # Constants and config
│       └── config.ts
└── assets/                # Images, fonts, etc.
```

## Development Tips

1. **Testing on Device**:
   - Install Expo Go app
   - Scan QR code from `npm start`

2. **Debugging**:
   - Use React Native Debugger
   - Enable remote debugging in dev menu
   - Check console logs

3. **Common Issues**:
   - Clear cache: `expo start -c`
   - Reinstall dependencies: `rm -rf node_modules && npm install`
   - Reset Metro bundler: `expo start --clear`

## Environment Variables

Create `.env` file (not tracked in git):

```
API_URL=https://your-backend-url.com
OAUTH_CLIENT_ID=your-oauth-client-id
```

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.

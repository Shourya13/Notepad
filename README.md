# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Build with EAS

Cloud builds run on Expo's servers — no local Android Studio or Xcode required. The project is already linked (`eas.projectId` in `app.json`, profiles in `eas.json`).

1. Install the CLI and sign in

   ```bash
   npm install -g eas-cli
   eas login
   ```

2. Build

   ```bash
   # Android APK for side-loading / testing
   eas build --platform android --profile preview

   # Android AAB for the Play Store
   eas build --platform android --profile production

   # iOS (requires an Apple Developer account)
   eas build --platform ios --profile preview

   # Both platforms in one go
   eas build --platform all --profile preview
   ```

3. Track and download

   The terminal prints a build URL, and every build is listed at [expo.dev](https://expo.dev) under your project → **Builds**, where you can download the artifact or scan a QR to install on device.

### Handy EAS commands

```bash
eas build:list          # recent builds
eas build:view <id>     # details for one build
eas update              # OTA JS-only updates (no rebuild)
eas submit -p android   # upload latest build to Play Store
eas submit -p ios       # upload to App Store Connect
```

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

# Notepad

Notes, todos, shopping lists, links and recipes in one Expo / React Native app, with optional
backup and sync to your own Google Drive.

## Download

**[Download the Android app (APK)](https://github.com/Shourya13/Notepad/raw/master/android/app/build/outputs/apk/release/app-release.apk)**

Open the link on your Android phone, open the downloaded file and tap **Install**. If Android asks,
allow your browser to install apps. The APK is not on the Play Store, so Android may warn you about
installing from outside it.

## Run locally

```bash
npm install
npm run web        # browser, fastest (data in localStorage)
npm start          # then scan the QR with Expo Go (SDK 54) on the same Wi-Fi
npm run android    # Android emulator (needs Android Studio)
```

Other network? `npx expo start --tunnel`. There is no iOS simulator on Windows; use an EAS build.

Google sign-in does **not** work in Expo Go on Android. Use a development build or the APK
(see "Build with EAS"). It works in the browser (`npm run web`) once the web client ID is set.

## Project layout

```
app/                  routes (expo-router): index, recipe/[id], themes, sync, oauthredirect
features/notepad/     store provider, local storage, entity hooks, UI
features/recipes/     recipe editor
features/sync/        Google auth, Drive client, merge logic, sync provider
hooks/use-app-theme   palette + preferences from the shared store
patches/              patch-package patches, applied on every npm install
```

Data flow: `NotepadStoreProvider` holds the single in-memory store and saves it to
`notepad-data-v1.json` (debounced). `DriveSyncProvider` sits on top and, when signed in,
merges that store with `notepad-data.json` in Drive's hidden app folder.

## Google Drive sync

Scope used: `drive.appdata` only. The app gets a private, hidden folder and cannot see any other
file in the account. Local data is the source of truth and works offline; sync merges per item
using `updatedAt`, and deletions propagate via tombstones. Theme preferences stay per device.

Sync is automatic once signed in: on sign-in, a few seconds after each change, on app start/foreground,
every ~90 s while the app is open, and immediately when the network returns. Offline edits stay on the
device and are merged when the connection is back (failed attempts retry with backoff).

## Share links into Notepad (Android)

`expo-share-intent` registers Notepad as a target for shared text. Share a link from any app, pick
Notepad, and the Add Link sheet opens with the URL filled in and the cursor on the description. Any
extra text shared with the link is pre-filled as the description. This needs a native build (APK /
dev build); it does nothing in Expo Go or on web. iOS is disabled in the plugin config.

### One-time setup (Google Cloud Console)

1. Create a project, then **APIs & Services > Library > Google Drive API > Enable**.
2. **OAuth consent screen**: External, add the `.../auth/drive.appdata` scope. Then **Publish app**
   (in "Testing" mode, refresh tokens expire after 7 days). `drive.appdata` is non-sensitive, so no
   Google verification review is needed.
3. **Credentials > Create OAuth client ID**:
   - **Android**: package `com.shouryami13.Notepad`, SHA-1 of your signing key. For EAS builds get it with
     `eas credentials` (Android > the build profile > Keystore).
   - **Web** (only for `npm run web`): authorized JavaScript origin and redirect URI
     `http://localhost:8081`.
4. Put the IDs in `.env` (copy `.env.example`):

   ```
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=....apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=....apps.googleusercontent.com
   ```

5. For EAS builds, `.env` is not uploaded. Add the same values as environment variables:

   ```bash
   eas env:create --name EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID --value <id> --environment preview --visibility plaintext
   ```

Then open the menu > **Backup & Sync** > **Sign in with Google**.

Notes: on web the sign-in lasts about an hour per browser tab (no refresh token without a client
secret). On Android it persists in the secure keystore. iOS is not set up (no bundle identifier yet).

## Build with EAS

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview      # APK for testing
eas build --platform android --profile production   # AAB for the Play Store
```

## Dependency overrides

`package.json` pins patched versions of `postcss`, `decode-uri-component`, `glob`, `minimatch`, `uuid`
(build-time only, pulled in by `expo-share-intent`) and `image-size` via `overrides` so `npm audit` is clean while Expo SDK 54 pins older tooling.

`image-size` 2.x dropped the file-path call that Metro 0.83 makes, so `patches/metro+0.83.3.patch`
(applied by the `postinstall` script via patch-package) reads the file into a buffer first. It is
applied on EAS builds too, so `patches/` must be committed. When Expo ships a newer Metro, delete the
patch, the `postinstall` script, `patch-package`, and the `image-size` override, then run `npm audit`.

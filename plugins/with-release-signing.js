// Lets local Gradle release builds be signed with your own keystore (for example the one EAS uses),
// instead of the public debug key the Expo template signs with.
//
// Put these four lines in %USERPROFILE%\.gradle\gradle.properties (outside the repo):
//   NOTEPAD_RELEASE_STORE_FILE=C:/Users/you/keys/notepad-release.jks
//   NOTEPAD_RELEASE_STORE_PASSWORD=...
//   NOTEPAD_RELEASE_KEY_ALIAS=...
//   NOTEPAD_RELEASE_KEY_PASSWORD=...
// Without them the build still signs with the debug key, exactly as before.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'NOTEPAD_RELEASE_STORE_FILE';

module.exports = (config) =>
  withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('with-release-signing expects a Groovy app/build.gradle.');
    }
    let contents = cfg.modResults.contents;
    if (contents.includes(MARKER)) {
      return cfg;
    }

    // 1. A release signing config that only activates when the properties exist.
    const withConfig = contents.replace(
      /(signingConfigs\s*\{\s*debug\s*\{[^}]*\}\s*)\}/,
      `$1    release {
            if (project.hasProperty('${MARKER}')) {
                storeFile file(${MARKER})
                storePassword NOTEPAD_RELEASE_STORE_PASSWORD
                keyAlias NOTEPAD_RELEASE_KEY_ALIAS
                keyPassword NOTEPAD_RELEASE_KEY_PASSWORD
            }
        }
    }`
    );
    if (withConfig === contents) {
      throw new Error('with-release-signing could not find the signingConfigs block.');
    }

    // 2. Use it for the release build type when configured, otherwise keep the debug key.
    const withBuildType = withConfig.replace(
      /(release\s*\{\s*(?:\/\/[^\n]*\n\s*)*)signingConfig signingConfigs\.debug/,
      `$1signingConfig project.hasProperty('${MARKER}') ? signingConfigs.release : signingConfigs.debug`
    );
    if (withBuildType === withConfig) {
      throw new Error('with-release-signing could not find the release build type.');
    }

    cfg.modResults.contents = withBuildType;
    return cfg;
  });

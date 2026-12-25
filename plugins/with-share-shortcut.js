// Publishes an Android "direct share" shortcut so Notepad can appear in the top row of the share sheet,
// next to messaging apps, instead of only in the long app list (which Android orders by past usage).
//
// It adds three things:
//   1. res/xml/shortcuts.xml declaring a share target for text,
//   2. a <meta-data> pointing MainActivity at that file,
//   3. a call in MainActivity.onCreate that publishes a dynamic shortcut in the share target's category.
const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  withMainActivity,
  AndroidConfig,
} = require('expo/config-plugins');

const MARKER = '@share-shortcut';

const categoryFor = (packageName) => `${packageName}.category.TEXT_SHARE_TARGET`;

const withShortcutsXml = (config) =>
  withDangerousMod(config, [
    'android',
    async (cfg) => {
      const packageName = cfg.android?.package ?? '';
      const dir = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res', 'xml');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, 'shortcuts.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
  <share-target android:targetClass="${packageName}.MainActivity">
    <data android:mimeType="text/plain" />
    <category android:name="${categoryFor(packageName)}" />
  </share-target>
</shortcuts>
`
      );
      return cfg;
    },
  ]);

const withShortcutsMetaData = (config) =>
  withAndroidManifest(config, (cfg) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(cfg.modResults);
    const metaData = activity['meta-data'] ?? [];
    const exists = metaData.some((item) => item.$['android:name'] === 'android.app.shortcuts');
    if (!exists) {
      metaData.push({
        $: { 'android:name': 'android.app.shortcuts', 'android:resource': '@xml/shortcuts' },
      });
    }
    activity['meta-data'] = metaData;
    return cfg;
  });

const withPublishShortcut = (config) =>
  withMainActivity(config, (cfg) => {
    if (cfg.modResults.language !== 'kt') {
      throw new Error('with-share-shortcut expects a Kotlin MainActivity.');
    }
    let contents = cfg.modResults.contents;
    if (contents.includes(MARKER)) {
      return cfg;
    }

    const category = categoryFor(cfg.android?.package ?? '');

    contents = contents.replace(
      'import android.os.Bundle',
      `import android.content.Intent
import android.os.Bundle
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat`
    );

    contents = contents.replace(
      'super.onCreate(null)',
      `super.onCreate(null)
    publishShareShortcut() // ${MARKER}`
    );

    contents = contents.replace(
      '  /**\n   * Returns the name of the main component',
      `  // Direct share target: lets Android list Notepad in the top row of the share sheet.
  private fun publishShareShortcut() {
    try {
      val shortcut = ShortcutInfoCompat.Builder(this, "notepad-share")
        .setShortLabel("Notepad")
        .setLongLabel("Save to Notepad")
        .setIcon(IconCompat.createWithResource(this, R.mipmap.ic_launcher))
        .setIntent(Intent(this, MainActivity::class.java).setAction(Intent.ACTION_MAIN))
        .setCategories(setOf("${category}"))
        .setLongLived(true)
        .build()
      ShortcutManagerCompat.pushDynamicShortcut(this, shortcut)
    } catch (_: Exception) {
      // Sharing still works through the normal app list if shortcuts are unavailable.
    }
  }

  /**
   * Returns the name of the main component`
    );

    if (!contents.includes('private fun publishShareShortcut')) {
      throw new Error('with-share-shortcut could not find an insertion point in MainActivity.kt.');
    }

    cfg.modResults.contents = contents;
    return cfg;
  });

module.exports = (config) => withPublishShortcut(withShortcutsMetaData(withShortcutsXml(config)));

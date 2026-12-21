#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
if [[ $# != 1 ]]; then
  echo "Usage: bash scripts/build-screenshot-app.sh /path/to/simulator/1001Companion.app" >&2
  exit 2
fi
source_app=$1
if [[ "$(plutil -extract DTPlatformName raw "$source_app/Info.plist")" != iphonesimulator ||
      "$(plutil -extract CFBundleIdentifier raw "$source_app/Info.plist")" != com.proper.liner ]]; then
  echo "This command requires a 1001 Albums Companion iOS Simulator build." >&2
  exit 2
fi

stage=$(mktemp -d "${TMPDIR:-/tmp}/liner-screenshots.XXXXXX")
app="$stage/1001Companion.app"
cp -R "$source_app" "$app"
app_id=com.proper.liner.capture
group="group.$app_id"
extension="$app/PlugIns/ExpoWidgetsTarget.appex"
plutil -replace CFBundleIdentifier -string "$app_id" "$app/Info.plist"
plutil -replace CFBundleURLTypes -json '[{"CFBundleURLSchemes":["linercapture"]}]' "$app/Info.plist"
plutil -replace ExpoWidgetsAppGroupIdentifier -string "$group" "$app/Info.plist"
plutil -replace CFBundleIdentifier -string "$app_id.widgets" "$extension/Info.plist"
plutil -replace ExpoWidgetsAppGroupIdentifier -string "$group" "$extension/Info.plist"
cp -R store/capture/art "$app/LinerDemoArt"

EXPO_OFFLINE=1 NODE_ENV=production bunx expo export:embed --platform ios --dev false --bytecode \
  --entry-file store/capture/entry.ts --bundle-output "$app/main.jsbundle" --assets-dest "$app" >&2

cat > "$stage/simulator-entitlements.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
  <key>com.apple.security.application-groups</key><array><string>$group</string></array>
</dict></plist>
EOF
codesign --force --sign - --entitlements "$stage/simulator-entitlements.plist" "$extension" >&2
codesign --force --sign - --entitlements "$stage/simulator-entitlements.plist" "$app" >&2
codesign --verify --deep --strict "$app"
echo "$app"

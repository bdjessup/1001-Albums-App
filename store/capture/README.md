# App Store screenshots

These captures use 1001 Albums Companion’s native Today, History, Stats and project switcher with two fictional projects, twelve original covers, and fixed listening histories. The capture entry supplies local data to the same screens that ship. The production entry uses the generator API.

Build 1001 Albums Companion for the iOS Simulator with the EAS `simulator` profile, download and extract the resulting app, then run this from the project root. The command prints a new app path. Its bundle identifier, URL scheme and widget group are separate from the installed 1001 Albums Companion app.

```sh
capture_app=$(bash scripts/build-screenshot-app.sh /path/to/simulator/1001Companion.app)
```

Open an English-language large iPhone simulator and a 13-inch iPad simulator in the Device panel. For each one, pass its bound `agent-device` executable and the path printed above.

```sh
bun scripts/capture-store-screenshots.mjs "$iphone_driver" "$capture_app" iphone store/screenshots
bun scripts/capture-store-screenshots.mjs "$ipad_driver" "$capture_app" ipad store/screenshots
```

For a capture over SSH, run the same script on the simulator Mac with the simulator's UUID. This path uses Xcode and AXe 2.1.1. Set `AXE_BIN` to the AXe executable if it is outside the SSH session's PATH. Run it in the logged-in user's GUI session so AXe can read the app's accessibility labels.

```sh
launchctl asuser "$(id -u)" "$(command -v bun)" scripts/capture-store-screenshots.mjs --simulator "$iphone_udid" "$capture_app" iphone store/screenshots
launchctl asuser "$(id -u)" "$(command -v bun)" scripts/capture-store-screenshots.mjs --simulator "$ipad_udid" "$capture_app" ipad store/screenshots
```

The script waits for visible screen content, captures at native resolution, checks the dimensions, and writes four opaque PNGs for each device. On a simulator with its default status bar it temporarily sets the time to 9:41. It verifies that switching projects changes the assigned album in both directions. The checked-in artwork keeps the capture independent of external image services.

## Upload to the draft listing

Use the authenticated App Store Connect CLI (`asc` 7.2 or later). The following commands target 1001 Albums Companion 1.0 in US English. The CLI validates the files, waits for processing and appends the sorted screenshots to the draft product page. It prints the asset and placement IDs for each file. On a partial run, check the existing placements before uploading the remaining files.

```sh
localization=41325e7e-f8b6-4458-82fd-97d58e8c3de9
asc screenshots upload --asset-library --version-localization "$localization" --device-type IPHONE_67 --path store/screenshots/iphone
asc screenshots upload --asset-library --version-localization "$localization" --device-type IPAD_PRO_3GEN_129 --path store/screenshots/ipad
```

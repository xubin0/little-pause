#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP_NAME="Little Pause.app"
DESTINATION="$ROOT/$APP_NAME"
BUILD_DIR="$(mktemp -d "$ROOT/.macos-build.XXXXXX")"
trap 'rm -rf "$BUILD_DIR"' EXIT
APP="$BUILD_DIR/$APP_NAME"

cd "$ROOT"
MACOS_APP=1 npm run build -- --outDir "$BUILD_DIR/web"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

mv "$BUILD_DIR/web" "$APP/Contents/Resources/web"
cp "$ROOT/scripts/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"

cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDisplayName</key>
  <string>Little Pause</string>
  <key>CFBundleExecutable</key>
  <string>Little Pause</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundleIdentifier</key>
  <string>com.littlepause.app</string>
  <key>CFBundleName</key>
  <string>Little Pause</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1</string>
</dict>
</plist>
PLIST

# Swift requires a main.swift entry point when compiling several source files.
cp "$ROOT/scripts/macos-launcher.swift" "$BUILD_DIR/main.swift"
swiftc -O -module-cache-path "$BUILD_DIR/module-cache" "$BUILD_DIR/main.swift" "$ROOT/scripts/timer-alerts.swift" \
  -framework Cocoa -framework WebKit -framework UserNotifications -o "$APP/Contents/MacOS/Little Pause"
plutil -lint "$APP/Contents/Info.plist"
codesign --force --sign - "$APP"
codesign --verify --strict "$APP"

if [[ -e "$DESTINATION" ]]; then
  mv "$DESTINATION" "$BUILD_DIR/previous.app"
fi
if ! mv "$APP" "$DESTINATION"; then
  if [[ -e "$BUILD_DIR/previous.app" ]]; then
    mv "$BUILD_DIR/previous.app" "$DESTINATION"
  fi
  exit 1
fi
echo "Created: $DESTINATION"

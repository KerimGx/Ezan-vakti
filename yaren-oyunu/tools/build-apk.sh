#!/usr/bin/env bash
# Ottomon APK'sını üretir:  tools/build-apk.sh  →  dist-apk/Ottomon-<sürüm>.apk
# Gerekenler: ANDROID_HOME (build-tools 35, platform 35), JDK 17+, Node. İmza anahtarı depoya girmez: $YAREN_KEYSTORE (yoksa .cache içinde üretilir).
set -euo pipefail; cd "$(dirname "$0")/.."; SDK="${ANDROID_HOME:-/opt/android-sdk}"; BT="$SDK/build-tools/35.0.1"; JAR="$SDK/platforms/android-35/android.jar"; B=.cache/apk; rm -rf "$B"; mkdir -p "$B"/{gen,cls,dex,assets} dist-apk
for f in models.bin doku; do [ -e "assets/$f" ] || { echo "assets/$f yok: README'deki Derleme bölümüne bak" >&2; exit 1; }; done; [ -f assets/ses/ses.json ] || python3 tools/build_audio.py; [ -f assets/portreler2.webp ] || node tools/build-portraits.mjs
rm -rf dist; node tools/build-web.mjs; cp -r dist "$B/assets/web"; V=$(sed -n 's/.*versionName="\([^"]*\)".*/\1/p' android/AndroidManifest.xml)
"$BT/aapt2" compile --dir android/res -o "$B/res.zip"
"$BT/aapt2" link -o "$B/a.apk" -I "$JAR" --manifest android/AndroidManifest.xml --java "$B/gen" -A "$B/assets" -0 .ogg -0 .webp -0 .woff2 -0 .bin --auto-add-overlay "$B/res.zip"
javac -nowarn -Xlint:-options -source 11 -target 11 -classpath "$JAR" -d "$B/cls" $(find android/src "$B/gen" -name '*.java') 2>&1 | grep -v JAVA_TOOL || true
"$BT/d8" --release --min-api 24 --lib "$JAR" --output "$B/dex" $(find "$B/cls" -name '*.class') 2>&1 | grep -v JAVA_TOOL || true
(cd "$B/dex" && zip -q ../a.apk classes.dex); "$BT/zipalign" -f -p 4 "$B/a.apk" "$B/b.apk"
KS="${YAREN_KEYSTORE:-.cache/yaren.keystore}"; PW="${YAREN_KEYPASS:-yaren-oyun}"; [ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass "$PW" -keypass "$PW" -alias yaren -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Yaren" 2>&1 | grep -v JAVA_TOOL || true
"$BT/apksigner" sign --ks "$KS" --ks-pass "pass:$PW" --key-pass "pass:$PW" --ks-key-alias yaren --out "dist-apk/Ottomon-$V.apk" "$B/b.apk" 2>&1 | grep -v JAVA_TOOL || true; rm -f dist-apk/*.idsig
"$BT/apksigner" verify --verbose --min-sdk-version 24 "dist-apk/Ottomon-$V.apk" 2>&1 | grep -E "^Verifies|scheme v[123]|ERROR|WARN" ; ls -la "dist-apk/Ottomon-$V.apk"

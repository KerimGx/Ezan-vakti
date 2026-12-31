#!/bin/bash
# APK üretir: bash android/derle.sh → android/yapi/SonAgit.apk (imza: android/sonagit.keystore; yoksa oluşturulur, depoya girmez)
set -euo pipefail
cd "$(dirname "$0")"; SDK=${ANDROID_HOME:-/opt/android-sdk}; BT=$(ls -d "$SDK"/build-tools/* | sort -V | tail -1); PL=$(ls -d "$SDK"/platforms/android-* | sort -V | tail -1)/android.jar
SURUM=$(node -p "require('../package.json').version"); KOD=${KOD:-$(echo "$SURUM" | awk -F. '{print $1*10000+$2*100+$3}')}; ANAHTAR=${ANAHTAR:-sonagit.keystore}; SIFRE=${SIFRE:-$(cat sifre.txt 2>/dev/null || true)}
if [ ! -f "$ANAHTAR" ]; then SIFRE=${SIFRE:-$(head -c 18 /dev/urandom | base64 | tr -d '/+=')}; echo "$SIFRE" > sifre.txt; chmod 600 sifre.txt; keytool -genkeypair -keystore "$ANAHTAR" -storepass "$SIFRE" -keypass "$SIFRE" -alias sonagit -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Son Agit" >/dev/null 2>&1; fi
rm -rf yapi; mkdir -p yapi/sinif yapi/dex yapi/ek/assets; (cd .. && node tools/build.mjs); cp -r ../dist yapi/ek/assets/www
"$BT/aapt2" compile --dir res -o yapi/res.zip
"$BT/aapt2" link -o yapi/ham.apk -I "$PL" --manifest AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 35 --version-code "$KOD" --version-name "$SURUM" -A yapi/ek/assets -0 ogg -0 webp -0 woff2 yapi/res.zip
javac -encoding UTF-8 -source 11 -target 11 -Xlint:-options -classpath "$PL" -d yapi/sinif $(find src -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$PL" --output yapi/dex $(find yapi/sinif -name '*.class')
(cd yapi/dex && zip -q -j ../ham.apk classes.dex)
"$BT/zipalign" -f -p 4 yapi/ham.apk yapi/hizali.apk
"$BT/apksigner" sign --ks "$ANAHTAR" --ks-pass "pass:$SIFRE" --key-pass "pass:$SIFRE" --out yapi/SonAgit.apk yapi/hizali.apk
"$BT/apksigner" verify --verbose yapi/SonAgit.apk | head -4; "$BT/aapt2" dump badging yapi/SonAgit.apk | grep -E "^package|sdkVersion|targetSdk|application-label:|launchable|uses-perm"; ls -la yapi/SonAgit.apk

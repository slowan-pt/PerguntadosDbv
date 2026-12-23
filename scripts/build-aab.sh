#!/bin/sh
# Gera o AAB assinado do Perguntados DBV sem Gradle:
# aapt2 (recursos/manifest) + javac + d8 (dex) + bundletool (bundle).
# Pré-requisitos: JDK 17+, Android SDK (platform 36, build-tools 35),
# bundletool.jar (BUNDLETOOL_JAR ou no PATH), site já buildado
# (node build.cjs && node modern.cjs) e variáveis de assinatura:
#   ANDROID_KEYSTORE_PATH ANDROID_KEYSTORE_PASSWORD
#   ANDROID_KEY_ALIAS ANDROID_KEY_PASSWORD
# Saída: build/PerguntadosDBV.aab
set -eu
cd "$(dirname "$0")/.."
: "${ANDROID_HOME:?defina ANDROID_HOME}"
: "${ANDROID_KEYSTORE_PATH:?defina ANDROID_KEYSTORE_PATH}"
: "${ANDROID_KEYSTORE_PASSWORD:?defina ANDROID_KEYSTORE_PASSWORD}"
: "${ANDROID_KEY_ALIAS:?defina ANDROID_KEY_ALIAS}"
: "${ANDROID_KEY_PASSWORD:?defina ANDROID_KEY_PASSWORD}"
BT="$ANDROID_HOME/build-tools/35.0.0"
JAR="${BUNDLETOOL_JAR:-bundletool.jar}"
VERSION_CODE=$(node -p "require('./version.json').versionCode")
VERSION_NAME=$(node -p "require('./version.json').versionName")
test -f site/index.html || { echo "site/index.html não existe: rode node build.cjs e node modern.cjs antes." >&2; exit 1; }
rm -rf build/aab && mkdir -p build/aab/module/manifest build/aab/module/dex build/aab/classes
"$BT/aapt2" compile --dir android/app/src/main/res -o build/aab/res.zip
sed 's/<manifest /<manifest package="br.fonseca.perguntadosdbv" /' \
  android/app/src/main/AndroidManifest.xml > build/aab/AndroidManifest.xml
"$BT/aapt2" link --proto-format -o build/aab/base.apk \
  -I "$ANDROID_HOME/platforms/android-36/android.jar" \
  --manifest build/aab/AndroidManifest.xml \
  --min-sdk-version 26 --target-sdk-version 36 \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  -R build/aab/res.zip --auto-add-overlay
cd build/aab/module && unzip -qo ../base.apk && mv AndroidManifest.xml manifest/AndroidManifest.xml && cd ../../..
javac -encoding UTF-8 -source 17 -target 17 \
  -classpath "$ANDROID_HOME/platforms/android-36/android.jar" \
  -d build/aab/classes \
  android/app/src/main/java/br/fonseca/perguntadosdbv/MainActivity.java
jar cf build/aab/code.jar -C build/aab/classes .
"$BT/d8" --release --min-api 26 --lib "$ANDROID_HOME/platforms/android-36/android.jar" \
  --output build/aab/module/dex build/aab/code.jar
mkdir -p build/aab/module/assets
cp -r site/. build/aab/module/assets/
rm -f build/aab/module/assets/sw.js build/aab/module/assets/_routes.json build/aab/module/assets/_worker.js
python3 - <<'PY'
p='build/aab/module/assets/index.html'
s=open(p,encoding='utf8').read().replace("if('serviceWorker' in navigator",'if(false')
open(p,'w',encoding='utf8').write(s)
PY
cd build/aab/module && zip -qr ../base.zip . && cd ../../..
java -jar "$JAR" build-bundle --modules=build/aab/base.zip --output=build/PerguntadosDBV.aab
jarsigner -keystore "$ANDROID_KEYSTORE_PATH" -storepass "$ANDROID_KEYSTORE_PASSWORD" \
  -keypass "$ANDROID_KEY_PASSWORD" -sigalg SHA256withRSA -digestalg SHA-256 \
  build/PerguntadosDBV.aab "$ANDROID_KEY_ALIAS"
java -jar "$JAR" validate --bundle=build/PerguntadosDBV.aab
echo "AAB pronto: build/PerguntadosDBV.aab (versionCode $VERSION_CODE, versionName $VERSION_NAME)"

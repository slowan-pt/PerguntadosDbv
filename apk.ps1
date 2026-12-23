$ErrorActionPreference='Stop'
$env:JAVA_HOME=Split-Path (Split-Path (Get-Command javac.exe).Source)
$bt="$env:ANDROID_HOME/build-tools/35.0.0"
$lib="$env:ANDROID_HOME/platforms/android-36/android.jar"
function Invoke-BuildStep { $program,$params=$args; & $program @params; if($LASTEXITCODE){throw $program} }
$store="$HOME/.android/fonseca-dbv.jks"
$pass="$store.pass"
if(!(Test-Path $store)){
 node -e "require('fs').writeFileSync(process.argv[1],require('crypto').randomBytes(32).toString('hex'))" $pass
 Invoke-BuildStep keytool -genkeypair -keystore $store '-storepass:file' $pass -alias dbv -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Perguntados DBV"
}
New-Item -ItemType Directory -Force android/assets | Out-Null
Copy-Item site/* android/assets -Recurse -Force -ErrorAction Stop
Push-Location android
try{
 (Get-Content assets/index.html -Raw).Replace("if('serviceWorker' in navigator","if(false") | Set-Content assets/index.html
 Invoke-BuildStep javac -encoding UTF-8 -source 17 -target 17 -classpath $lib -d classes app/src/main/java/br/fonseca/perguntadosdbv/MainActivity.java
 Invoke-BuildStep jar cf code.jar -C classes .
 Invoke-BuildStep "$bt/d8.bat" --min-api 26 --lib $lib --output dex code.jar
 Invoke-BuildStep "$bt/aapt.exe" package -f -M app/src/main/AndroidManifest.xml -S app/src/main/res -A assets -I $lib -F base.apk
 Invoke-BuildStep jar uf base.apk -C dex classes.dex
 Invoke-BuildStep "$bt/zipalign.exe" -f 4 base.apk aligned.apk
 Invoke-BuildStep "$bt/apksigner.bat" sign --ks $store --ks-pass "file:$pass" --out ../Perguntados-DBV.apk aligned.apk
 Invoke-BuildStep "$bt/apksigner.bat" verify --verbose ../Perguntados-DBV.apk
}finally{Pop-Location}


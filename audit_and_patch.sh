#!/usr/bin/env bash
set -e

echo "=== 1. Revisar compileSdk y minSdk ==="
grep -rnE "compileSdk|minSdk|targetSdk" android/ || true

echo "=== 2. Revisar permisos en AndroidManifest.xml ==="
grep -n "uses-permission" android/app/src/main/AndroidManifest.xml || true

echo "=== 3. Revisar si MainActivity pide permisos en runtime ==="
grep -rnE "requestPermissions|POST_NOTIFICATIONS|ACCESS_FINE_LOCATION" android/app/src/main/java/ || true

echo "=== 4. Revisar workflow de GitHub Actions ==="
cat .github/workflows/build-apk.yml 2>/dev/null || echo "No encontrado"

echo "=== 5. Parche seguro de MainActivity.java (si falta requestPermissions) ==="
python3 - <<'PY'
from pathlib import Path
p = Path("android/app/src/main/java/com/antenalibre/app/MainActivity.java")
if p.exists():
    code = p.read_text(encoding="utf-8")
    if "requestPermissions" not in code and "onCreate" in code:
        helper = """
    private void ensureWatchPermissions() {
        if (android.os.Build.VERSION.SDK_INT >= 23) {
            java.util.List<String> req = new java.util.ArrayList<>();
            if (checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED)
                req.add(android.Manifest.permission.ACCESS_FINE_LOCATION);
            if (android.os.Build.VERSION.SDK_INT >= 33 &&
                checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED)
                req.add(android.Manifest.permission.POST_NOTIFICATIONS);
            if (!req.isEmpty()) requestPermissions(req.toArray(new String[0]), 4041);
        }
    }
"""
        idx = code.rfind("}")
        code = code[:idx] + helper + "}\n"
        code = code.replace("super.onCreate(savedInstanceState);", "super.onCreate(savedInstanceState);\n        ensureWatchPermissions();", 1)
        p.write_text(code, encoding="utf-8")
        print("MainActivity.java actualizado.")

from pathlib import Path

manifest_path = Path("android/app/src/main/AndroidManifest.xml")
if manifest_path.exists():
    xml = manifest_path.read_text(encoding="utf-8")
    perms = [
        "android.permission.FOREGROUND_SERVICE",
        "android.permission.FOREGROUND_SERVICE_DATA_SYNC",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.POST_NOTIFICATIONS",
    ]
    for p in perms:
        tag = f'<uses-permission android:name="{p}" />'
        if tag not in xml and "</manifest>" in xml:
            xml = xml.replace("</manifest>", f"    {tag}\n</manifest>")
    svc = '<service android:name=".SignalWatchService" android:exported="false" android:foregroundServiceType="dataSync" />'
    if "SignalWatchService" not in xml and "</application>" in xml:
        xml = xml.replace("</application>", f"    {svc}\n</application>")
    manifest_path.write_text(xml, encoding="utf-8")

bridge_path = Path("android/app/src/main/java/com/antenalibre/app/AntenaBridge.java")
if bridge_path.exists():
    java = bridge_path.read_text(encoding="utf-8")
    if "startSignalWatch" not in java and "}" in java:
        addon = """
    @android.webkit.JavascriptInterface
    public void startSignalWatch() {
        android.content.Context ctx = activity.getApplicationContext();
        android.content.Intent i = new android.content.Intent(ctx, SignalWatchService.class);
        if (android.os.Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(i);
        else ctx.startService(i);
    }

    @android.webkit.JavascriptInterface
    public void stopSignalWatch() {
        android.content.Context ctx = activity.getApplicationContext();
        ctx.stopService(new android.content.Intent(ctx, SignalWatchService.class));
    }

    @android.webkit.JavascriptInterface
    public void dialUssd(String code) {
        if (code == null || code.isEmpty()) return;
        String uri = "tel:" + android.net.Uri.encode(code);
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_DIAL, android.net.Uri.parse(uri));
        i.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
        activity.startActivity(i);
    }
}
"""
        idx = java.rfind("}")
        java = java[:idx] + addon
        bridge_path.write_text(java, encoding="utf-8")
print("Manifest y AntenaBridge actualizados.")

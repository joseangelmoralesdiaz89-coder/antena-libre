package com.antenalibre.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.webkit.WebViewAssetLoader;

public class MainActivity extends AppCompatActivity {
  private static final String HOST = "appassets.androidplatform.net";
  private WebView web;
  private AntenaBridge bridge;

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
        ensureWatchPermissions();
    setContentView(R.layout.activity_main);
    web = findViewById(R.id.webview);
    bridge = new AntenaBridge(this);
    bridge.setWebView(web);

    final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
        .setDomain(HOST)
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
        .build();

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
    web.addJavascriptInterface(bridge, "Android");
    web.addJavascriptInterface(bridge, "AntenaBridge");

    web.setWebViewClient(new WebViewClient() {
      @Override
      public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        return loader.shouldInterceptRequest(r.getUrl());
      }

      @Override
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (HOST.equals(u.getHost())) return false;
        startActivity(new Intent(Intent.ACTION_VIEW, u));
        return true;
      }
    });

    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override
      public void handleOnBackPressed() {
        if (web.canGoBack()) {
          web.goBack();
        } else {
          setEnabled(false);
          getOnBackPressedDispatcher().onBackPressed();
        }
      }
    });

    if (savedInstanceState != null) web.restoreState(savedInstanceState);
    else web.loadUrl("https://" + HOST + "/assets/web/index.html");

    if (!bridge.hasAllPermissions()) bridge.askPermissions();
  }

  @Override
  protected void onResume() {
    super.onResume();
    bridge.start();
  }

  @Override
  protected void onPause() {
    bridge.stop();
    super.onPause();
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
    super.onRequestPermissionsResult(code, perms, results);
    bridge.start();
  }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    web.saveState(out);
  }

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

    public static android.webkit.ValueCallback<android.net.Uri[]> alFileCb;
    public static final int AL_FILE_REQ = 4099;
    public void alOpenFilePicker() {
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_GET_CONTENT);
        i.addCategory(android.content.Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        startActivityForResult(android.content.Intent.createChooser(i, "Elegir 368.csv o JSON"), AL_FILE_REQ);
    }
    @Override
    protected void onActivityResult(int requestCode, int resultCode, android.content.Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == AL_FILE_REQ) {
            android.net.Uri uri = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
            if (alFileCb != null) {
                alFileCb.onReceiveValue(uri != null ? new android.net.Uri[]{uri} : null);
                alFileCb = null;
            }
            if (uri != null && web != null) {
                new Thread(() -> {
                    try (java.io.InputStream is = getContentResolver().openInputStream(uri);
                         java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(is, java.nio.charset.StandardCharsets.UTF_8))) {
                        StringBuilder sb = new StringBuilder();
                        String line; int n = 0;
                        while ((line = br.readLine()) != null && n < 25000) { sb.append(line).append("\\n"); n++; }
                        String q = org.json.JSONObject.quote(sb.toString());
                        final String qFinal = q;
                        final android.webkit.WebView webFinal = web;
                        new android.os.Handler(android.os.Looper.getMainLooper()).post(new Runnable() { @Override public void run() { if (webFinal != null) webFinal.evaluateJavascript("window.LibreNativeImport && window.LibreNativeImport(" + qFinal + ");", null); } });
                    } catch (Exception e) {
                        String err = org.json.JSONObject.quote(e.getMessage());
                        final String errFinal = err;
                        final android.webkit.WebView webErr = web;
                        new android.os.Handler(android.os.Looper.getMainLooper()).post(new Runnable() { @Override public void run() { if (webErr != null) webErr.evaluateJavascript("window.LibreNativeImportError && window.LibreNativeImportError(" + errFinal + ");", null); } });
                    }
                }).start();
            }
        }
    }
}

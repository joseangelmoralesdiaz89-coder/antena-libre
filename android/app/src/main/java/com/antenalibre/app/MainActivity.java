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
        try { android.webkit.WebView w = findViewById(android.R.id.content).findViewWithTag("webview"); if (w != null) sWebView = w; } catch (Exception ignored) {}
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

    private android.webkit.ValueCallback<android.net.Uri[]> filePathCallback;
    private static final int FILE_CHOOSER_REQ = 4042;

    private void enableFileChooser(android.webkit.WebView wv) {
        if (wv == null) return;
        wv.setWebChromeClient(new android.webkit.WebChromeClient() {
            @Override
            public boolean onShowFileChooser(android.webkit.WebView webView, android.webkit.ValueCallback<android.net.Uri[]> cb, FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = cb;
                android.content.Intent intent = new android.content.Intent(android.content.Intent.ACTION_GET_CONTENT);
                intent.addCategory(android.content.Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                try {
                    startActivityForResult(android.content.Intent.createChooser(intent, "Elegir archivo JSON o CSV"), FILE_CHOOSER_REQ);
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }
        });
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, android.content.Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQ && filePathCallback != null) {
            android.net.Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    results = new android.net.Uri[n];
                    for (int i = 0; i < n; i++) results[i] = data.getClipData().getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    results = new android.net.Uri[]{ data.getData() };
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    public static android.webkit.WebView sWebView;
    public static android.webkit.ValueCallback<android.net.Uri[]> sFileCb;
    public static final int AL_PICK_TOWERS_REQ = 4099;

    public void openTowersPicker() {
        android.content.Intent i = new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(android.content.Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        startActivityForResult(i, AL_PICK_TOWERS_REQ);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, android.content.Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == AL_PICK_TOWERS_REQ) {
            android.net.Uri uri = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
            if (sFileCb != null) {
                sFileCb.onReceiveValue(uri != null ? new android.net.Uri[]{uri} : null);
                sFileCb = null;
            }
            if (uri != null && sWebView != null) {
                new Thread(() -> {
                    try (java.io.InputStream is = getContentResolver().openInputStream(uri);
                         java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(is, java.nio.charset.StandardCharsets.UTF_8))) {
                        StringBuilder sb = new StringBuilder();
                        String line;
                        int count = 0;
                        while ((line = br.readLine()) != null && count < 25000) {
                            sb.append(line).append("\n");
                            count++;
                        }
                        String jsonStr = org.json.JSONObject.quote(sb.toString());
                        runOnUiThread(() -> sWebView.evaluateJavascript(
                            "window.LibreNativeImport && window.LibreNativeImport(" + jsonStr + ");", null));
                    } catch (Exception e) {
                        String err = org.json.JSONObject.quote(e.getMessage());
                        runOnUiThread(() -> sWebView.evaluateJavascript(
                            "window.LibreNativeImportError && window.LibreNativeImportError(" + err + ");", null));
                    }
                }).start();
            }
        }
    }
}

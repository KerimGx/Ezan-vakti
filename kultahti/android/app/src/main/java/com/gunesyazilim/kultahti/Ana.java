package com.gunesyazilim.kultahti;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.util.AtomicFile;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/** Oyunu APK içindeki dosyalardan açan tam ekran kabuk. Hiçbir istek ağa çıkmaz. */
public class Ana extends Activity {
  private static final String KOK = "https://oyun.kultahti.local/";
  private WebView web;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    web = new WebView(this);
    web.setBackgroundColor(0xff050406);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.addJavascriptInterface(new Depo(new File(getFilesDir(), "kayit.json")), "Depo");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String u = r.getUrl().toString();
        if (u.startsWith(KOK)) {
          String p = r.getUrl().getPath();
          String ad = p == null || p.equals("/") ? "index.html" : p.substring(1);
          if (!ad.contains("..")) try { return new WebResourceResponse(tur(ad), ad.matches(".*\\.(html|js|css|json)") ? "utf-8" : null, getAssets().open("www/" + ad)); } catch (IOException yok) { /* aşağıda 404 */ }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
    });
    setContentView(web);
    tamEkran();
    web.loadUrl(KOK);
  }
  /** Kaydı bölünmeden ve anında diske yazar; sayfada yalnız APK içindeki dosyalar çalıştığı için köprü dışarıya açık değildir. */
  static final class Depo {
    private final AtomicFile dosya;
    Depo(File f) { dosya = new AtomicFile(f); }
    @JavascriptInterface public synchronized boolean yaz(String s) {
      FileOutputStream o = null;
      try { o = dosya.startWrite(); o.write(s.getBytes(StandardCharsets.UTF_8)); dosya.finishWrite(o); return true; }
      catch (IOException e) { if (o != null) dosya.failWrite(o); return false; }
    }
    @JavascriptInterface public synchronized String oku() {
      try { return new String(dosya.readFully(), StandardCharsets.UTF_8); } catch (IOException e) { return ""; }
    }
  }
  private static String tur(String ad) {
    if (ad.endsWith(".html")) return "text/html";
    if (ad.endsWith(".js")) return "text/javascript";
    if (ad.endsWith(".css")) return "text/css";
    if (ad.endsWith(".json")) return "application/json";
    if (ad.endsWith(".png")) return "image/png";
    if (ad.endsWith(".woff2")) return "font/woff2";
    return "application/octet-stream";
  }
  @SuppressWarnings("deprecation") private void tamEkran() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) tamEkran(); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @SuppressWarnings("deprecation") @Override public void onBackPressed() {
    // Oyun geri tuşunu kullandıysa (panel kapat / menü aç) true döner; ana menüdeyse uygulama arka plana iner.
    web.evaluateJavascript("window.geri?window.geri():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
  }
}

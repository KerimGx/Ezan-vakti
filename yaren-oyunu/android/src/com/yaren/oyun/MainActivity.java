package com.yaren.oyun;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/** Oyunu tam ekran bir WebView içinde çalıştırır. Bütün dosyalar APK'nın içinden gelir; internet yalnızca arkadaş odası için kullanılır. */
public class MainActivity extends Activity {
    private static final String HOST = "yaren.oyun.local";
    private static final String KOK = "https://" + HOST + "/";
    private WebView web;
    private FrameLayout kap;
    private SharedPreferences kayit;
    private long sonGeri;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        kayit = getSharedPreferences("kayit", MODE_PRIVATE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        kap = new FrameLayout(this);
        kap.setBackgroundColor(Color.rgb(29, 20, 56));
        setContentView(kap);
        tamEkran();
        kur();
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void kur() {
        try {
            web = new WebView(this);
        } catch (RuntimeException e) {
            Toast.makeText(this, "Android System WebView bulunamadı ya da güncelleniyor. Biraz sonra yeniden dene.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        web.setBackgroundColor(Color.rgb(29, 20, 56));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Kopru(), "YarenApp");
        web.setWebViewClient(new Istemci());
        kap.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(KOK + "index.html");
    }

    private void tamEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean odak) {
        super.onWindowFocusChanged(odak);
        if (odak) tamEkran();
    }

    @Override
    protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.yarenPause&&yarenPause(true)", null);
            web.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        tamEkran();
        if (web != null) {
            web.onResume();
            web.evaluateJavascript("window.yarenPause&&yarenPause(false)", null);
        }
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            kap.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("window.yarenBack?yarenBack():0", v -> {
            if ("1".equals(v)) return;
            long t = System.currentTimeMillis();
            if (t - sonGeri < 2200) finish();
            else {
                sonGeri = t;
                Toast.makeText(this, "Çıkmak için bir kez daha geri bas.", Toast.LENGTH_SHORT).show();
            }
        });
    }

    /** Oyunun kullandığı küçük köprü: kayıt, titreşim ve oda davetini paylaşma. */
    private class Kopru {
        @JavascriptInterface
        public void save(String k, String v) {
            if (k != null && k.startsWith("yaren.")) kayit.edit().putString(k, v).apply();
        }

        @JavascriptInterface
        public String load(String k) {
            return k != null && k.startsWith("yaren.") ? kayit.getString(k, "") : "";
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator t = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (t == null || !t.hasVibrator()) return;
            int n = Math.max(1, Math.min(200, ms));
            if (Build.VERSION.SDK_INT >= 26) t.vibrate(VibrationEffect.createOneShot(n, VibrationEffect.DEFAULT_AMPLITUDE));
            else t.vibrate(n);
        }

        /** birlikte çekilen fotoğrafı galeriye yazar (Android 10 ve üstünde izin gerekmez) */
        @JavascriptInterface
        public boolean resim(String b64, String ad) {
            if (b64 == null || b64.length() > 8000000 || Build.VERSION.SDK_INT < 29) return false;
            try {
                byte[] v = Base64.decode(b64, Base64.DEFAULT);
                if (v.length < 3 || (v[0] & 0xff) != 0xff || (v[1] & 0xff) != 0xd8) return false;
                ContentValues c = new ContentValues();
                c.put(MediaStore.Images.Media.DISPLAY_NAME, "ottomon-" + System.currentTimeMillis() + ".jpg");
                c.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                c.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Ottomon");
                Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c);
                if (u == null) return false;
                try (OutputStream o = getContentResolver().openOutputStream(u)) {
                    if (o == null) return false;
                    o.write(v);
                }
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void paylas(String metin) {
            if (metin == null || metin.isEmpty()) return;
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, metin.substring(0, Math.min(400, metin.length())));
            runOnUiThread(() -> {
                try {
                    startActivity(Intent.createChooser(i, "Arkadaşını çağır"));
                } catch (RuntimeException e) {
                    Toast.makeText(MainActivity.this, "Paylaşma açılamadı. Oda kodunu arkadaşına söyle.", Toast.LENGTH_SHORT).show();
                }
            });
        }
    }

    /** https://yaren.oyun.local/ adresini APK içindeki web klasörüne bağlar; başka hiçbir sayfaya gidilmez. */
    private class Istemci extends WebViewClient {
        private WebResourceResponse yanit(int kod, String neden, String tur, InputStream g, long uzunluk) {
            Map<String, String> h = new HashMap<>();
            h.put("Cache-Control", "no-cache");
            if (uzunluk >= 0) h.put("Content-Length", Long.toString(uzunluk));
            boolean metin = tur.startsWith("text/") || tur.endsWith("json");
            return new WebResourceResponse(tur, metin ? "utf-8" : null, kod, neden, h, g);
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            if (!HOST.equals(r.getUrl().getHost())) return yanit(403, "Forbidden", "text/plain", new ByteArrayInputStream(new byte[0]), 0);
            String p = r.getUrl().getPath();
            p = p == null || p.equals("/") ? "index.html" : p.substring(1);
            if (p.contains("..")) return yanit(404, "Not Found", "text/plain", new ByteArrayInputStream(new byte[0]), 0);
            try {
                InputStream g = getAssets().open("web/" + p, android.content.res.AssetManager.ACCESS_STREAMING);
                long n = -1;
                try (android.content.res.AssetFileDescriptor d = getAssets().openFd("web/" + p)) {
                    n = d.getLength();
                } catch (IOException e) { /* sıkıştırılmış dosya: uzunluk bilinmiyor */ }
                return yanit(200, "OK", tur(p), g, n);
            } catch (IOException e) {
                return yanit(404, "Not Found", "text/plain", new ByteArrayInputStream(new byte[0]), 0);
            }
        }

        private String tur(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "text/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".json")) return "application/json";
            if (p.endsWith(".webp")) return "image/webp";
            if (p.endsWith(".woff2")) return "font/woff2";
            if (p.endsWith(".ogg")) return "audio/ogg";
            return "application/octet-stream";
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !HOST.equals(r.getUrl().getHost());
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            kap.removeView(v);
            v.destroy();
            web = null;
            kur();
            return true;
        }
    }
}

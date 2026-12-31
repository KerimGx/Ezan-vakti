package com.sonagit.oyun;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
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
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** Oyunu uygulama içindeki dosyalardan açan tam ekran pencere. İnternet kullanmaz. */
public final class Oyun extends Activity {
    private static final String EV = "sonagit.oyun";
    private static final String KOK = "https://" + EV + "/";
    private static final Map<String, String> TUR = new HashMap<>();

    static {
        TUR.put("html", "text/html");
        TUR.put("js", "text/javascript");
        TUR.put("css", "text/css");
        TUR.put("json", "application/json");
        TUR.put("webp", "image/webp");
        TUR.put("ogg", "audio/ogg");
        TUR.put("woff2", "font/woff2");
        TUR.put("txt", "text/plain");
        TUR.put("bin", "application/octet-stream");
    }

    private WebView web;

    @Override
    protected void onCreate(Bundle durum) {
        super.onCreate(durum);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = w.getAttributes();
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            w.setAttributes(p);
        }
        kur();
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void kur() {
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(5, 4, 6));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        a.setSupportZoom(false);
        a.setTextZoom(100);
        a.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.addJavascriptInterface(new Kopru(), "Kopru");
        web.setWebViewClient(new Istemci());
        setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        tamEkran();
        web.loadUrl(KOK + "index.html");
    }

    @SuppressWarnings("deprecation")
    private void tamEkran() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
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
            web.evaluateJavascript("window.OYUN&&OYUN.kaydet&&OYUN.kaydet()", null);
            web.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        tamEkran();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            ((ViewGroup) web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    @SuppressLint("GestureBackNavigation")
    public void onBackPressed() {
        if (web != null) web.evaluateJavascript("window.geri&&geri()", null);
    }

    /** Sahte adresten gelen istekleri uygulama içindeki www klasöründen karşılar. */
    private final class Istemci extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Map<String, String> b = new HashMap<>();
            b.put("Cache-Control", "no-store");
            String yol = q.getUrl().getPath();
            if (EV.equals(q.getUrl().getHost()) && yol != null && !yol.contains("..")) {
                if (yol.equals("/")) yol = "/index.html";
                String uz = yol.substring(yol.lastIndexOf('.') + 1);
                String tur = TUR.containsKey(uz) ? TUR.get(uz) : "application/octet-stream";
                boolean yazi = tur.startsWith("text/") || uz.equals("json");
                try {
                    InputStream i = getAssets().open("www" + yol);
                    return new WebResourceResponse(tur, yazi ? "utf-8" : null, 200, "OK", b, i);
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", b, new ByteArrayInputStream(new byte[0]));
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 403, "Kapali", b, new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            return !EV.equals(q.getUrl().getHost());
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (web != null) {
                ((ViewGroup) web.getParent()).removeView(web);
                web.destroy();
                web = null;
            }
            kur();
            return true;
        }
    }

    /** Sayfanın çağırdığı köprü: kayıt dosyası, titreşim, çıkış. */
    private final class Kopru {
        private final File kayit = new File(getFilesDir(), "kayit.json");
        private final File yedek = new File(getFilesDir(), "kayit.yedek.json");

        @JavascriptInterface
        public synchronized String oku() {
            String s = dosya(kayit);
            return s != null && s.endsWith("}") ? s : dosya(yedek);
        }

        @JavascriptInterface
        public synchronized void yaz(String s) {
            if (s == null || s.length() < 2) return;
            File g = new File(getFilesDir(), "kayit.gecici");
            try (FileOutputStream o = new FileOutputStream(g)) {
                o.write(s.getBytes(StandardCharsets.UTF_8));
                o.getFD().sync();
            } catch (IOException e) {
                return;
            }
            if (kayit.exists()) {
                yedek.delete();
                kayit.renameTo(yedek);
            }
            g.renameTo(kayit);
        }

        private String dosya(File f) {
            if (!f.exists()) return null;
            try (FileInputStream i = new FileInputStream(f)) {
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] t = new byte[16384];
                int n;
                while ((n = i.read(t)) > 0) o.write(t, 0, n);
                return new String(o.toByteArray(), StandardCharsets.UTF_8);
            } catch (IOException e) {
                return null;
            }
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void titre(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            long s = Math.max(1, Math.min(400, ms));
            try {
                if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(s, VibrationEffect.DEFAULT_AMPLITUDE));
                else v.vibrate(s);
            } catch (RuntimeException e) {
                // titreşim olmadan da oynanır
            }
        }

        @JavascriptInterface
        public void cik() {
            runOnUiThread(Oyun.this::finish);
        }
    }
}

package com.gunesyazilim.cihangir;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

import androidx.webkit.WebViewAssetLoader;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Oyunu tam ekran bir WebView içinde, tamamen çevrimdışı çalıştırır. */
public class MainActivity extends Activity {
    private static final String ORIGIN = "appassets.androidplatform.net";
    private static final String START = "https://" + ORIGIN + "/assets/www/index.html";
    private WebView web;
    private int crashes;
    private long lastCrash;

    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private final Lan lan = new Lan(this::lanEvent);
    private WifiManager.MulticastLock wifi;

    /** Yerel ağ olaylarını oyuna iletir; bütün değerler onaltılık ya da base64 metindir. */
    private void lanEvent(String kind, String a, String b) {
        runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript("window.onLan&&window.onLan('" + kind + "','" + a + "','" + b + "')", null);
        });
    }

    /** Bazı telefonlar ekran açıkken bile yayın paketlerini süzer; oda açıkken süzgeci kaldır. */
    private void hold(boolean on) {
        try {
            if (wifi == null) {
                WifiManager m = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
                if (m == null) return;
                wifi = m.createMulticastLock("cihangir");
                wifi.setReferenceCounted(false);
            }
            if (on) wifi.acquire();
            else if (wifi.isHeld()) wifi.release();
        } catch (RuntimeException e) {
            Log.w("Cihangir", "wifi", e);
        }
    }

    /** Oyunun Android tarafına açılan tek kapısı. */
    public final class Bridge {
        @JavascriptInterface
        public void exit() {
            runOnUiThread(() -> finishAndRemoveTask());
        }

        /** Oda kodunu paylaşma penceresini açar. */
        @JavascriptInterface
        public void share(String text) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
        }

        @JavascriptInterface
        public void lanStart(String topic, String id, String code, String name) {
            work.execute(() -> { hold(true); lan.start(topic, id, code, name); });
        }

        @JavascriptInterface
        public void lanSend(String id, String data) {
            lan.send(id, data);
        }

        @JavascriptInterface
        public void lanStop() {
            work.execute(() -> { lan.stop(); hold(false); });
        }

        @JavascriptInterface
        public void lanScan(boolean on) {
            work.execute(() -> { hold(on); lan.scan(on); });
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        }
        open();
        immersive();
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void open() {
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 7, 16));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.i("Cihangir", m.messageLevel() + " " + m.message() + " @" + m.lineNumber());
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !ORIGIN.equals(r.getUrl().getHost());
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                // Bellek azaldığında sistem çizim sürecini kapatabilir: oyunu yeniden aç, kayıt yerinde durur.
                if (v != web) return true;
                ViewGroup parent = (ViewGroup) v.getParent();
                if (parent != null) parent.removeView(v);
                v.destroy();
                long now = SystemClock.elapsedRealtime();
                crashes = now - lastCrash < 120000 ? crashes + 1 : 1;
                lastCrash = now;
                if (crashes > 2) {
                    web = null;
                    failed();
                } else {
                    open();
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(START);
        web.requestFocus();
    }

    private void failed() {
        TextView t = new TextView(this);
        t.setText(R.string.failed);
        t.setTextColor(Color.rgb(243, 217, 149));
        t.setTextSize(17);
        t.setGravity(Gravity.CENTER);
        t.setPadding(80, 40, 80, 40);
        setContentView(t);
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    private void back() {
        if (web == null) { finishAndRemoveTask(); return; }
        web.evaluateJavascript("window.onAndroidBack?(window.onAndroidBack(),1):0",
                r -> { if (!"1".equals(r)) finishAndRemoveTask(); });
    }

    @Override
    public void onBackPressed() {
        back();
    }

    @Override
    public boolean onKeyDown(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK && e.getRepeatCount() > 0) return true;
        return super.onKeyDown(code, e);
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (has) immersive();
    }

    @Override
    protected void onPause() {
        // Önce oyuna haber ver (kaydeder ve sesi keser), sonra WebView'i uyut.
        if (web != null) web.evaluateJavascript("window.onAndroidPause&&window.onAndroidPause()", null);
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        if (web != null) web.evaluateJavascript("window.onAndroidResume&&window.onAndroidResume()", null);
        immersive();
    }

    @Override
    protected void onDestroy() {
        work.execute(() -> { lan.scan(false); lan.stop(); hold(false); });
        work.shutdown();
        if (web != null) web.destroy();
        super.onDestroy();
    }
}

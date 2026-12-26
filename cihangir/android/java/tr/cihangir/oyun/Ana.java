package tr.cihangir.oyun;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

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

/** Oyunu uygulama içindeki dosyalardan çalıştıran tek ekran. Ağ izni yoktur; bütün istekler assets/ klasöründen karşılanır. */
public class Ana extends Activity {
    static final String KOK = "https://oyun.cihangir.invalid/";
    static final int HABER_SAYISI = 8;
    private FrameLayout cerceve;
    private WebView web;
    private int klavye = -1;
    private String kenar = "";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        cerceve = new FrameLayout(this);
        cerceve.setBackgroundColor(0xFF0B202C);
        setContentView(cerceve);
        cerceve.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
                kenarOku(w);
                return w;
            }
        });
        cerceve.getViewTreeObserver().addOnGlobalLayoutListener(new ViewTreeObserver.OnGlobalLayoutListener() {
            @Override
            public void onGlobalLayout() {
                klavyeOku();
            }
        });
        webKur();
        tamEkran();
    }

    private void webKur() {
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B202C);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setUseWideViewPort(true);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.addJavascriptInterface(new Kopru(), "Yerel");
        web.setWebViewClient(new Istemci());
        cerceve.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(KOK + "index.html");
    }

    private void tamEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController k = getWindow().getInsetsController();
            if (k != null) {
                k.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                k.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    /** Çentik paylarını sayfaya bildirir. */
    private void kenarOku(WindowInsets w) {
        if (Build.VERSION.SDK_INT < 28) return;
        DisplayCutout c = w.getDisplayCutout();
        float d = getResources().getDisplayMetrics().density;
        kenar = c == null ? "0,0,0,0" : (int) (c.getSafeInsetLeft() / d) + "," + (int) (c.getSafeInsetTop() / d) + "," + (int) (c.getSafeInsetRight() / d) + "," + (int) (c.getSafeInsetBottom() / d);
        js("window.kenar&&kenar(" + kenar + ")");
    }

    /** Klavyenin sayfayı ne kadar örttüğünü bildirir. */
    private void klavyeOku() {
        if (web == null) return;
        Rect r = new Rect();
        cerceve.getWindowVisibleDisplayFrame(r);
        int[] yer = new int[2];
        web.getLocationOnScreen(yer);
        int o = Math.max(0, yer[1] + web.getHeight() - r.bottom);
        if (o < web.getHeight() * .15) o = 0;
        if (o == klavye) return;
        boolean kapandi = klavye > 0 && o == 0;
        klavye = o;
        js("window.klavye&&klavye(" + (int) (o / getResources().getDisplayMetrics().density) + ")");
        if (kapandi) tamEkran();
    }

    private void js(final String kod) {
        if (web != null) web.evaluateJavascript(kod, null);
    }

    @Override
    public void onWindowFocusChanged(boolean o) {
        super.onWindowFocusChanged(o);
        if (o) tamEkran();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (web != null) {
            js("window.duraklat&&duraklat()");
            web.onPause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            js("window.surdur&&surdur()");
        }
        tamEkran();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            cerceve.removeView(web);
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
        web.evaluateJavascript("!!(window.geriTusu&&geriTusu())", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String s) {
                if (!"true".equals(s)) moveTaskToBack(true);
            }
        });
    }

    private final class Istemci extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest i) {
            String u = i.getUrl().toString();
            if (!u.startsWith(KOK)) return null;
            String yol = i.getUrl().getPath();
            if (yol == null || yol.length() < 2) yol = "/index.html";
            Map<String, String> b = new HashMap<>();
            b.put("Cache-Control", "no-store");
            try {
                InputStream g = getAssets().open("web" + yol, AssetManager.ACCESS_STREAMING);
                String t = tur(yol);
                return new WebResourceResponse(t, t.startsWith("text/") ? "utf-8" : null, 200, "OK", b, g);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", b, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest i) {
            return !i.getUrl().toString().startsWith(KOK);
        }

        @Override
        public void onPageFinished(WebView v, String u) {
            if (kenar.length() > 0) js("window.kenar&&kenar(" + kenar + ")");
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            cerceve.removeView(v);
            v.destroy();
            if (v == web) {
                web = null;
                webKur();
            }
            return true;
        }
    }

    static String tur(String y) {
        if (y.endsWith(".html")) return "text/html";
        if (y.endsWith(".js")) return "text/javascript";
        if (y.endsWith(".css")) return "text/css";
        if (y.endsWith(".txt")) return "text/plain";
        if (y.endsWith(".webp")) return "image/webp";
        if (y.endsWith(".woff2")) return "font/woff2";
        if (y.endsWith(".ogg")) return "audio/ogg";
        return "application/octet-stream";
    }

    static PendingIntent haberNiyeti(Context c, int i, String m, int ek) {
        Intent n = new Intent(c, Haberci.class).setAction("haber" + i).putExtra("m", m).putExtra("i", i);
        return PendingIntent.getBroadcast(c, i, n, ek | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Sayfanın kullandığı yerel işlevler. */
    private final class Kopru {
        private final File dosya = new File(getFilesDir(), "kayit.json");

        @JavascriptInterface
        public synchronized void kaydet(String k) {
            File g = new File(getFilesDir(), "kayit.yeni");
            try {
                if (k == null || k.length() == 0) {
                    dosya.delete();
                    return;
                }
                try (FileOutputStream f = new FileOutputStream(g)) {
                    f.write(k.getBytes(StandardCharsets.UTF_8));
                    f.getFD().sync();
                }
                g.renameTo(dosya);
            } catch (IOException e) {
                g.delete();
            }
        }

        @JavascriptInterface
        public synchronized String yukle() {
            if (!dosya.exists()) return "";
            try (FileInputStream f = new FileInputStream(dosya)) {
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] t = new byte[16384];
                int n;
                while ((n = f.read(t)) > 0) o.write(t, 0, n);
                return new String(o.toByteArray(), StandardCharsets.UTF_8);
            } catch (IOException e) {
                return "";
            }
        }

        @JavascriptInterface
        public void titret(int ms) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            ms = Math.max(1, Math.min(400, ms));
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, ms < 20 ? 60 : VibrationEffect.DEFAULT_AMPLITUDE));
            else v.vibrate(ms);
        }

        @JavascriptInterface
        public void kopyala(final String m) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Cihangir", m));
                }
            });
        }

        @JavascriptInterface
        public boolean bildirim() {
            return true;
        }

        @JavascriptInterface
        public void bildirimIzni() {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }

        @JavascriptInterface
        public void bildirimKur(String j) {
            bildirimSil();
            try {
                JSONArray l = new JSONArray(j);
                AlarmManager a = (AlarmManager) getSystemService(ALARM_SERVICE);
                for (int i = 0; i < l.length() && i < HABER_SAYISI; i++) {
                    JSONObject o = l.getJSONObject(i);
                    a.set(AlarmManager.RTC_WAKEUP, o.getLong("t"), haberNiyeti(Ana.this, i, o.getString("m"), PendingIntent.FLAG_UPDATE_CURRENT));
                }
            } catch (Exception e) {
                bildirimSil();
            }
        }

        @JavascriptInterface
        public void bildirimSil() {
            AlarmManager a = (AlarmManager) getSystemService(ALARM_SERVICE);
            for (int i = 0; i < HABER_SAYISI; i++) {
                PendingIntent p = haberNiyeti(Ana.this, i, "", PendingIntent.FLAG_NO_CREATE);
                if (p != null) {
                    a.cancel(p);
                    p.cancel();
                }
            }
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancelAll();
        }
    }
}

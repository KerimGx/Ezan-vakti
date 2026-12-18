package com.kerimgx.yaratikavcisi;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.webkit.JavascriptInterface;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        web.setBackgroundColor(0xFF1D1B2E);
        web.setWebViewClient(new WebViewClient());
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.addJavascriptInterface(new Kopru(), "Android");
        setContentView(web);
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("file:///android_asset/index.html");
    }

    // Oyun içi ayarlardan ekran yönü seçimi: otomatik / dikey / yatay
    class Kopru {
        @JavascriptInterface
        public void yonAyarla(final String yon) {
            runOnUiThread(() -> {
                int o = ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR;
                if ("dikey".equals(yon)) o = ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT;
                else if ("yatay".equals(yon)) o = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
                setRequestedOrientation(o);
            });
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.geriTusu ? geriTusu() : 'cik'", value -> {
            if (value != null && value.contains("cik")) finish();
        });
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("try{ if (O) kaydet(); }catch(e){}", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }
}

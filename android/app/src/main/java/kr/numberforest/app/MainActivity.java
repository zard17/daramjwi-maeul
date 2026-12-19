package kr.numberforest.app;

import android.app.Activity;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** 숫자숲 마을: 앱 안에 든 웹앱을 전체 화면 WebView로 보여 준다. 인터넷을 쓰지 않는다. */
public class MainActivity extends Activity {
    private static final String START = "https://appassets.androidplatform.net/assets/www/index.html?v=" + BuildConfig.VERSION_CODE;
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        tts = new TextToSpeech(getApplicationContext(), status -> {
            if (status != TextToSpeech.SUCCESS) return;
            int r = tts.setLanguage(Locale.KOREAN);
            ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
            tts.setSpeechRate(0.9f);
            tts.setPitch(1.2f);
        });

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // 진행 기록(localStorage)
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.clearCache(true);
        s.setTextZoom(100);                    // 기기 글자 크기 설정에 화면이 깨지지 않게
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setBackgroundColor(0xFF2F7D5B);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true); // 글자 선택 메뉴 막기(보호자 꾹 누르기는 웹에서 처리)
        web.setHapticFeedbackEnabled(false);
        web.addJavascriptInterface(new Tts(), "NativeTTS");
        web.addJavascriptInterface(new App(), "NativeApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                WebResourceResponse r = loader.shouldInterceptRequest(req.getUrl());
                if (r != null) {                 // 앱을 업데이트해도 옛 파일이 캐시에서 나오지 않게
                    Map<String, String> h = new HashMap<>();
                    h.put("Cache-Control", "no-store, max-age=0");
                    r.setResponseHeaders(h);
                }
                return r;
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                Uri u = req.getUrl();              // 앱 밖 주소로는 나가지 않는다
                return !"appassets.androidplatform.net".equals(u.getHost());
            }
        });
        setContentView(web);
        if (saved == null) web.loadUrl(START); else web.restoreState(saved);
    }

    private void immersive() {
        int flags = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
        getWindow().getDecorView().setSystemUiVisibility(flags);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onPause() { if (tts != null) tts.stop(); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
    @Override protected void onDestroy() { if (tts != null) tts.shutdown(); web.destroy(); super.onDestroy(); }

    @Override
    public void onBackPressed() {
        // 뒤로 가기: 마을이 아니면 마을로, 마을이면 아무 일도 없음(아이가 실수로 앱을 닫지 않게)
        web.evaluateJavascript("window.__nf&&window.__nf.nav('home')", null);
    }

    private class App {
        @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }
    }

    private class Tts {
        @JavascriptInterface public void speak(String text) {
            if (ttsReady && text != null) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "nf");
        }
        @JavascriptInterface public void stop() { if (tts != null) tts.stop(); }
        @JavascriptInterface public boolean ready() { return ttsReady; }
    }
}

package kr.numberforest.app;

import android.app.Activity;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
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
import java.util.MissingResourceException;
import java.util.Set;

/** 숫자숲 마을: 앱 안에 든 웹앱을 전체 화면 WebView로 보여 준다. 인터넷은 보호자가 로그인했을 때 진도를 맞추는 데만 쓴다(js/sync.js). */
public class MainActivity extends Activity {
    private static final String START = "https://appassets.androidplatform.net/assets/www/index.html?v=" + BuildConfig.VERSION_CODE;
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsUp, ttsReady;   // ttsUp: 음성 엔진이 켜짐, ttsReady: 한국어도 됨
    private volatile Voice enVoice;
    /** 영어권 음성을 고르는 순서(js/speech.js의 EN과 같게 둔다) */
    private static final String[] EN = {"USA", "CAN", "GBR", "AUS", "NZL", "IRL"};   // 음성 엔진마다 en-US 또는 eng-USA로 적으므로 세 글자로 맞춰 견준다

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        tts = new TextToSpeech(getApplicationContext(), status -> {
            if (status != TextToSpeech.SUCCESS) return;
            int r = tts.setLanguage(Locale.KOREAN);
            ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
            ttsUp = true;
            if (web != null) web.evaluateJavascript("window.dispatchEvent(new Event('nf-voices'))", null);   // 이제 영어 음성이 있는지 알 수 있다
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

    /** 기기 안에 있는(인터넷이 필요 없는) 영어권 음성 가운데 하나. 없으면 null. */
    private Voice english() {
        if (enVoice != null || !ttsUp) return enVoice;
        try {
            Set<Voice> all = tts.getVoices();
            int low = Integer.MAX_VALUE;
            if (all != null) for (Voice v : all) {
                if (v == null || v.isNetworkConnectionRequired()) continue;
                Set<String> f = v.getFeatures();
                if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                String lang, country;
                try { lang = v.getLocale().getISO3Language(); country = v.getLocale().getISO3Country(); } catch (MissingResourceException e) { continue; }
                if (!"eng".equals(lang)) continue;
                for (int i = 0; i < EN.length; i++) {
                    int score = i * 1000 - v.getQuality();
                    if (EN[i].equals(country) && score < low) { low = score; enVoice = v; }
                }
            }
        } catch (Exception e) { /* 음성 목록을 못 주는 엔진: 영어 없음으로 다룬다 */ }
        return enVoice;
    }

    private class Tts {
        private boolean korean;   // 지금 한국어 음성이 골라져 있는지
        /** 한국어(보리 목소리). 하던 말은 끊는다. 언어·높이는 부를 때마다 정한다: 이미 줄 선 말에는 영향이 없다. */
        @JavascriptInterface public void speak(String text) { korean(text, TextToSpeech.QUEUE_FLUSH); }
        /** 한국어를 하던 말(영어) 뒤에 잇는다. */
        @JavascriptInterface public void speakAfter(String text) { korean(text, TextToSpeech.QUEUE_ADD); }
        private synchronized void korean(String text, int queue) {
            if (text == null || !ttsUp) return;
            if (!ttsReady) { tts.stop(); return; }
            if (!korean) {
                int r = tts.setLanguage(Locale.KOREAN);   // 못 바꾸면 영어 음성이 한국어를 읽게 되므로 말하지 않는다
                if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) { if (queue == TextToSpeech.QUEUE_FLUSH) tts.stop(); return; }
                korean = true;
            }
            tts.setSpeechRate(0.9f);
            tts.setPitch(1.2f);
            tts.speak(text, queue, null, "nf");
        }
        /** 영어 원어민 음성. after면 하던 말 뒤에 잇고, 아니면 끊고 말한다. 영어 음성이 없으면 말하지 않는다. */
        @JavascriptInterface public synchronized void speakEn(String text, boolean after) {
            Voice v = english();
            if (text == null || v == null) return;
            korean = false;
            if (tts.setVoice(v) != TextToSpeech.SUCCESS) { enVoice = null; return; }   // 지워진 음성일 수 있다: 다음에 다시 찾는다
            tts.setSpeechRate(0.85f);
            tts.setPitch(1f);
            tts.speak(text, after ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH, null, "nf-en");
        }
        @JavascriptInterface public synchronized boolean hasEnglish() { return english() != null; }
        @JavascriptInterface public void stop() { if (tts != null) tts.stop(); }
        @JavascriptInterface public boolean ready() { return ttsReady; }
    }
}

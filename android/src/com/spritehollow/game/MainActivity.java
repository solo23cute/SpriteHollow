package com.spritehollow.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;

public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private static final String BG = "#0B0A16";

    private WebView webView;
    private VoiceBridge voice;
    private AuthBridge auth;
    /* System chrome, in CSS pixels, handed to the page as its --safe-* vars. */
    private int safeLeft;
    private int safeTop;
    private int safeRight;
    private int safeBottom;
    private boolean safeKnown;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_FULL_USER);

        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);

        webView = new WebView(this);
        WebView.setWebContentsDebuggingEnabled(true);
        webView.setBackgroundColor(Color.parseColor(BG));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

        voice = new VoiceBridge(this);
        webView.addJavascriptInterface(voice, "Voice");
        NotifyBridge.ensureChannel(this);
        webView.addJavascriptInterface(new NotifyBridge(this), "Notifier");
        // Google's web sign-in is blocked inside a WebView; this bridge runs the
        // account picker natively and returns only an ID token to the page.
        auth = new AuthBridge(this, webView);
        webView.addJavascriptInterface(auth, "HollowAuth");
        if (Build.VERSION.SDK_INT >= 33 && !NotifyBridge.allowed(this)) {
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 4109);
        }
        webView.setWebViewClient(new AssetClient(this, HOST, getAssets()) {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                // A reload clears the inline custom properties; put them back.
                pushSafeCss();
            }
        });
        setContentView(webView);
        // The insets controller needs the window's decor view, so immersive mode
        // starts only once the content view exists.
        applyImmersive();
        applySafeInsets();
        webView.loadUrl(START_URL);
    }

    /* The menu and every mini game fill the display: the status and navigation
       bars stay hidden, and a swipe brings them back for a moment. */
    private void applyImmersive() {
        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 29) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams params = window.getAttributes();
            params.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(params);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            /* The decor still fits the window so the keyboard keeps resizing the
               page; with the bars hidden there are no insets left to consume. */
            window.setDecorFitsSystemWindows(true);
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.systemBars());
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            window.getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    /* Android's WebView resolves env(safe-area-inset-*) to zero even with a
       cutout, so the shell measures the cutout and any visible bars itself and
       writes them to the page's --safe-* variables. */
    private void applySafeInsets() {
        getWindow().getDecorView().setOnApplyWindowInsetsListener((view, insets) -> {
            int left = 0;
            int top = 0;
            int right = 0;
            int bottom = 0;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets chrome = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                left = chrome.left;
                top = chrome.top;
                right = chrome.right;
                bottom = chrome.bottom;
            } else {
                left = insets.getSystemWindowInsetLeft();
                top = insets.getSystemWindowInsetTop();
                right = insets.getSystemWindowInsetRight();
                bottom = insets.getSystemWindowInsetBottom();
                if (Build.VERSION.SDK_INT >= 28) {
                    android.view.DisplayCutout cutout = insets.getDisplayCutout();
                    if (cutout != null) {
                        left = Math.max(left, cutout.getSafeInsetLeft());
                        top = Math.max(top, cutout.getSafeInsetTop());
                        right = Math.max(right, cutout.getSafeInsetRight());
                        bottom = Math.max(bottom, cutout.getSafeInsetBottom());
                    }
                }
            }
            /* The decor normally fits the window, so a cutout has already
               pushed the WebView below or beside it. Only the part of an inset
               the page does not already clear is worth handing over, or the
               bars would pad a second time. */
            int[] viewOrigin = new int[2];
            int[] webOrigin = new int[2];
            view.getLocationOnScreen(viewOrigin);
            webView.getLocationOnScreen(webOrigin);
            int usedLeft = Math.max(0, webOrigin[0] - viewOrigin[0]);
            int usedTop = Math.max(0, webOrigin[1] - viewOrigin[1]);
            int usedRight = Math.max(0, view.getWidth() - usedLeft - webView.getWidth());
            int usedBottom = Math.max(0, view.getHeight() - usedTop - webView.getHeight());

            float density = getResources().getDisplayMetrics().density;
            if (density <= 0f) density = 1f;
            setSafeInsets(
                Math.round(slack(left, usedLeft) / density),
                Math.round(slack(top, usedTop) / density),
                Math.round(slack(right, usedRight) / density),
                Math.round(slack(bottom, usedBottom) / density));
            return insets;
        });
        getWindow().getDecorView().requestApplyInsets();
    }

    private static int slack(int inset, int alreadyCleared) {
        return Math.max(0, inset - alreadyCleared);
    }

    private void setSafeInsets(int left, int top, int right, int bottom) {
        boolean changed = !safeKnown
            || left != safeLeft || top != safeTop || right != safeRight || bottom != safeBottom;
        safeLeft = left;
        safeTop = top;
        safeRight = right;
        safeBottom = bottom;
        safeKnown = true;
        if (changed) pushSafeCss();
    }

    private void pushSafeCss() {
        if (webView == null) return;
        /* Insets can arrive before the WebView has a document, where
           documentElement is still null; skip that push and let the
           onPageFinished pass write the variables instead. */
        String js = "(function(){var d=document.documentElement;if(!d||!d.style)return;var s=d.style;"
            + "s.setProperty('--safe-l','" + safeLeft + "px');"
            + "s.setProperty('--safe-t','" + safeTop + "px');"
            + "s.setProperty('--safe-r','" + safeRight + "px');"
            + "s.setProperty('--safe-b','" + safeBottom + "px');"
            + "})();";
        webView.post(() -> {
            if (webView != null) webView.evaluateJavascript(js, null);
        });
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyImmersive();
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
            "(function(){try{var h=window.closeTopLayer?window.closeTopLayer():false;if(!h){location.href='spritehollow://exit';}}catch(e){location.href='spritehollow://exit';}})()",
            null
        );
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (auth != null && auth.handleActivityResult(requestCode, data)) return;
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    protected void onDestroy() {
        if (voice != null) {
            voice.shutdown();
            voice = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}

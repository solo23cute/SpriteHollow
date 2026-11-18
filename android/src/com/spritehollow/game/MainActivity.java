package com.spritehollow.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private static final String BG = "#0B0A16";
    private static final String STARTUP_TAG = "SpriteHollowStartup";
    /* The page hands off on its first committed frame; this is the fallback for
       a page that never gets there (missing asset, thrown boot). */
    private static final long SPLASH_TIMEOUT_MS = 9000;
    /* The reminder prompt waits until the launched window has settled: a system
       dialog during startup steals focus from the window still being drawn. */
    private static final long REMINDER_PROMPT_DELAY_MS = 4500;

    private WebView webView;
    private VoiceBridge voice;
    private AuthBridge auth;
    /* Branded first frame drawn by Android, so the window is never black while
       the WebView loads and parses the boot bundle. */
    private View splash;
    private FrameLayout root;
    private boolean splashDismissed;
    private boolean remindersAsked;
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

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor(BG));
        splash = buildSplash();
        root.addView(splash, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        // The first pre-draw is the frame the player actually sees, and it is the
        // perceived-startup mark. The WebView is only created afterwards: its
        // first paint otherwise holds the window's first frame back until the
        // page has loaded, which is exactly the black gap this removes.
        splash.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override
            public boolean onPreDraw() {
                splash.getViewTreeObserver().removeOnPreDrawListener(this);
                Log.i(STARTUP_TAG, "splash-drawn");
                root.post(MainActivity.this::startWebView);
                return true;
            }
        });
        // The insets controller needs the window's decor view, so immersive mode
        // starts only once the content view exists.
        applyImmersive();
        applySafeInsets();
    }

    /* Created after the splash frame is on screen, so the branded splash owns
       the first frame instead of waiting behind the WebView. */
    @SuppressLint("SetJavaScriptEnabled")
    private void startWebView() {
        if (webView != null) return;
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
        webView.addJavascriptInterface(new NotifyBridge(this), "Notifier");
        // Google's web sign-in is blocked inside a WebView; this bridge runs the
        // account picker natively and returns only an ID token to the page.
        auth = new AuthBridge(this, webView);
        webView.addJavascriptInterface(auth, "HollowAuth");
        webView.addJavascriptInterface(new SplashBridge(), "HollowSplash");
        webView.setWebViewClient(new AssetClient(this, HOST, getAssets()) {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                // A reload clears the inline custom properties; put them back.
                pushSafeCss();
            }
        });
        root.addView(webView, 0, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        getWindow().getDecorView().requestApplyInsets();
        webView.loadUrl(START_URL);
        if (splash != null) splash.postDelayed(() -> dismissSplash("timeout"), SPLASH_TIMEOUT_MS);
    }

    /* The static first frame: the same palette and title the in-app boot splash
       uses, drawn by Android without waiting for the WebView. */
    private View buildSplash() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{Color.parseColor("#1B1740"), Color.parseColor("#0B0A16")}));
        box.setContentDescription("Sprite Hollow");

        ImageView mark = new ImageView(this);
        mark.setImageResource(R.drawable.ic_launcher);
        LinearLayout.LayoutParams markParams = new LinearLayout.LayoutParams(dp(76), dp(76));
        markParams.bottomMargin = dp(16);
        box.addView(mark, markParams);

        TextView title = new TextView(this);
        title.setText("Sprite Hollow");
        title.setTextColor(Color.parseColor("#F4F1FF"));
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 27);
        title.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
        title.setGravity(Gravity.CENTER);
        box.addView(title);

        TextView tagline = new TextView(this);
        tagline.setText("A tiny creature sanctuary");
        tagline.setTextColor(Color.parseColor("#B9AEE6"));
        tagline.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        tagline.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams tagParams = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tagParams.topMargin = dp(6);
        box.addView(tagline, tagParams);
        return box;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    /* Called by the page (src/boot-budget.js) once its first frame is committed,
       and by the fallback timer otherwise. */
    private void dismissSplash(String reason) {
        if (splashDismissed || splash == null) return;
        splashDismissed = true;
        final View view = splash;
        splash = null;
        Log.i(STARTUP_TAG, "handoff:" + reason);
        view.animate().alpha(0f).setDuration(180).withEndAction(() -> {
            if (view.getParent() instanceof ViewGroup) {
                ((ViewGroup) view.getParent()).removeView(view);
            }
            /* Nothing here blocks the hand-off: the permission prompt is a
               separate launch of the system dialog, not part of the transition. */
            if (root != null) root.postDelayed(this::maybeAskReminders, REMINDER_PROMPT_DELAY_MS);
        }).start();
    }

    /* Deferred to the first frame's aftermath rather than onCreate: asking during
       launch both delays the frame and drops the prompt on a window the player
       has not seen yet. */
    private void maybeAskReminders() {
        if (remindersAsked || isFinishing()) return;
        remindersAsked = true;
        NotifyBridge.ensureChannel(this);
        if (Build.VERSION.SDK_INT < 33 || NotifyBridge.allowed(this)) return;
        requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 4109);
    }

    private class SplashBridge {
        @JavascriptInterface
        public void ready() {
            runOnUiThread(() -> dismissSplash("ready"));
        }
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
            /* Insets can arrive before the deferred WebView exists. */
            if (webView == null) return insets;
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

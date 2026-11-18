package com.spritehollow.game;

import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONObject;

/* The aapt2 fallback build compiles against android.jar alone, so it cannot
   link Google Play Services. This stand-in keeps MainActivity's HollowAuth
   handshake intact but tells the page that native sign-in is unavailable
   instead of leaving its promise pending. The Gradle build compiles the real
   AuthBridge from android/src. */
class AuthBridge {

    private static final String UNAVAILABLE =
            "Google sign-in is not included in this fallback build. Use the Gradle release build for cloud sync.";

    private final WebView webView;

    AuthBridge(MainActivity activity, WebView webView) {
        this.webView = webView;
    }

    @JavascriptInterface
    public void signIn(final String serverClientId) {
        deliver("", UNAVAILABLE);
    }

    /* No sign-in activity is launched, so no result can belong to this bridge. */
    boolean handleActivityResult(int requestCode, Intent data) {
        return false;
    }

    private void deliver(final String token, final String error) {
        final String script = "window.__hollowAuthResult && window.__hollowAuthResult("
                + JSONObject.quote(token == null ? "" : token) + ", "
                + JSONObject.quote(error == null ? "" : error) + ");";
        webView.post(() -> {
            try {
                webView.evaluateJavascript(script, null);
            } catch (Exception ignored) {
                /* The page is going away; there is nothing left to deliver to. */
            }
        });
    }
}

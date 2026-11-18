package com.spritehollow.game;

import android.content.Intent;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.tasks.Task;

import org.json.JSONObject;

/* Google refuses to run its JavaScript sign-in popup inside a WebView, so the
   Android shell runs the native account picker instead and hands only the
   resulting ID token to the page, which exchanges it for a Firebase session.

   The page calls HollowAuth.signIn(webClientId) and eventually receives
   window.__hollowAuthResult(token, errorMessage). An empty token plus a message
   means the user cancelled, no account exists, or the app is misconfigured. */
class AuthBridge {

    private static final String TAG = "HollowAuth";
    private static final int REQUEST_SIGN_IN = 4201;

    private final MainActivity activity;
    private final WebView webView;
    private GoogleSignInClient client;

    AuthBridge(MainActivity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
    }

    @JavascriptInterface
    public void signIn(final String serverClientId) {
        activity.runOnUiThread(() -> {
            final String clientId = serverClientId == null ? "" : serverClientId.trim();
            if (clientId.isEmpty()) {
                deliver("", "Cloud setup needs the Web client ID from Firebase → Authentication → Google → Web SDK configuration.");
                return;
            }
            try {
                GoogleSignInOptions options = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                        .requestIdToken(clientId)
                        .requestEmail()
                        .build();
                client = GoogleSignIn.getClient(activity, options);
            } catch (Exception err) {
                Log.w(TAG, "Could not build the sign-in client", err);
                deliver("", "Could not start Google sign-in. The Web client ID looks invalid.");
                return;
            }
            try {
                activity.startActivityForResult(client.getSignInIntent(), REQUEST_SIGN_IN);
            } catch (Exception err) {
                Log.w(TAG, "Could not open the account picker", err);
                deliver("", "Could not open the Google account picker on this device.");
            }
        });
    }

    /* Returns true when the result belongs to sign-in, so MainActivity can stop. */
    boolean handleActivityResult(int requestCode, Intent data) {
        if (requestCode != REQUEST_SIGN_IN) return false;
        Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(data);
        /* getResult() blocks while the task is still resolving. This method runs
           on the UI thread from onActivityResult, so wait for completion instead
           of turning a slow Google response into an ANR. */
        task.addOnCompleteListener(activity, completed -> {
            try {
                GoogleSignInAccount account = completed.getResult(ApiException.class);
                String token = account == null ? null : account.getIdToken();
                if (token == null || token.isEmpty()) {
                    deliver("", "Google did not return an ID token. Check that the Web client ID matches this Firebase project.");
                    return;
                }
                deliver(token, "");
            } catch (ApiException err) {
                deliverApiError(err);
            }
        });
        return true;
    }

    private void deliverApiError(ApiException err) {
        int code = err.getStatusCode();
        Log.w(TAG, "Google sign-in failed with status " + code, err);
        if (code == 12501) {
            deliver("", "Google sign-in was cancelled.");
        } else if (code == 12502) {
            deliver("", "Google sign-in is already in progress.");
        } else if (code == 12500) {
            deliver("", "Google sign-in failed. Register this app's SHA-1 in Firebase, then try again.");
        } else if (code == 7) {
            deliver("", "No network connection. Reconnect and try again.");
        } else {
            deliver("", "Google sign-in failed on this device (code " + code + ").");
        }
    }

    /* evaluateJavascript must run on the WebView thread, and the callback is
       fire-and-forget: the page owns the promise and its timeout. */
    private void deliver(String token, String error) {
        final String script = "window.__hollowAuthResult && window.__hollowAuthResult("
                + JSONObject.quote(token == null ? "" : token) + ", "
                + JSONObject.quote(error == null ? "" : error) + ");";
        webView.post(() -> {
            try {
                webView.evaluateJavascript(script, null);
            } catch (Exception err) {
                Log.w(TAG, "Could not deliver the sign-in result", err);
            }
        });
    }
}

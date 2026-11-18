package com.spritehollow.game;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;

import java.util.Locale;

/** Offline voice lines through the device's text-to-speech engine. */
class VoiceBridge implements TextToSpeech.OnInitListener {

    private final Context context;
    private final Handler main = new Handler(Looper.getMainLooper());
    /* Binding TTS is a service connection plus a language-pack load. The page
       only needs the engine once something is spoken, so the first utterance
       creates it instead of app launch. */
    private TextToSpeech tts;
    private volatile boolean ready = false;
    private volatile String pending = null;
    private volatile String voiceType = "female";

    VoiceBridge(Context context) {
        this.context = context.getApplicationContext();
    }

    private synchronized void ensure() {
        if (tts != null) return;
        try {
            tts = new TextToSpeech(context, this);
        } catch (Exception ignored) {
            // No engine on this device: Voice.supported() stays false.
            tts = null;
        }
    }

    @Override
    public void onInit(int status) {
        TextToSpeech engine = tts;
        if (engine == null || status != TextToSpeech.SUCCESS) return;
        int language = engine.setLanguage(Locale.US);
        if (language == TextToSpeech.LANG_MISSING_DATA || language == TextToSpeech.LANG_NOT_SUPPORTED) return;
        applyTuning();
        ready = true;
        String queued = pending;
        pending = null;
        if (queued != null) speakNow(queued);
    }

    @JavascriptInterface
    public void setType(String type) {
        if ("male".equals(type)) voiceType = "male";
        else if ("female".equals(type)) voiceType = "female";
    }

    private void applyTuning() {
        TextToSpeech engine = tts;
        if (engine == null) return;
        boolean male = "male".equals(voiceType);
        try {
            engine.setPitch(male ? 0.8f : 1.1f);
            engine.setSpeechRate(male ? 0.96f : 1.0f);
        } catch (Exception ignored) {
            // A busy engine keeps its previous tuning.
        }
    }

    @JavascriptInterface
    public void speak(String text) {
        if (text == null) return;
        String clean = text.trim();
        if (clean.isEmpty()) return;
        if (ready) {
            speakNow(clean);
            return;
        }
        pending = clean;
        main.post(this::ensure);
    }

    private void speakNow(final String text) {
        main.post(() -> {
            TextToSpeech engine = tts;
            if (engine == null) return;
            try {
                applyTuning();
                engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "spritehollow");
            } catch (Exception ignored) {
                // A missing or busy TTS engine should never break the game.
            }
        });
    }

    @JavascriptInterface
    public void stop() {
        TextToSpeech engine = tts;
        if (engine == null) return;
        main.post(() -> {
            try {
                engine.stop();
            } catch (Exception ignored) {
                // Nothing to stop.
            }
        });
    }

    @JavascriptInterface
    public boolean isAvailable() {
        return ready;
    }

    void shutdown() {
        TextToSpeech engine = tts;
        tts = null;
        ready = false;
        if (engine == null) return;
        main.post(() -> {
            try {
                engine.stop();
                engine.shutdown();
            } catch (Exception ignored) {
                // Engine already gone.
            }
        });
    }
}

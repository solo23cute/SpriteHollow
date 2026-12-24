package com.spritehollow.game;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/* Posts the reminders that the web layer prepares on the way out: one care
   summary plus one alarm per upcoming check-in window. Everything is rewritten
   each time the app is backgrounded and cleared when it opens again. */
public class NotifyBridge {

    static final String CHANNEL = "sprite-reminders";
    private static final int ALARM_ID = 4107;
    private static final int NOTICE_ID = 4108;
    private static final int CHECKIN_BASE = 4200;
    private static final int CHECKIN_COUNT = 4;
    private static final int TEST_ALARM_ID = 4300;
    private static final int TEST_NOTICE_ID = 4301;
    private static final int REQUEST_ID = 4109;
    private static final String PERMISSION = "android.permission.POST_NOTIFICATIONS";

    private final MainActivity activity;

    NotifyBridge(MainActivity activity) {
        this.activity = activity;
    }

    private static int pendingFlags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    }

    static void ensureChannel(Context ctx) {
        // Notification channels arrived in API 26; older devices post directly.
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel channel = new NotificationChannel(
                CHANNEL, "Sprite reminders", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setDescription("Care nudges and check-in reminders from the Hollow.");
        nm.createNotificationChannel(channel);
    }

    static boolean allowed(Context ctx) {
        if (Build.VERSION.SDK_INT < 33) return true;
        return ctx.checkSelfPermission(PERMISSION) == PackageManager.PERMISSION_GRANTED;
    }

    static void show(Context ctx, String title, String body) {
        show(ctx, title, body, NOTICE_ID);
    }

    static void show(Context ctx, String title, String body, int id) {
        ensureChannel(ctx);
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm == null) return;
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent tap = PendingIntent.getActivity(ctx, id, open, pendingFlags());
        Notification.Builder builder = (Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, CHANNEL)
                : new Notification.Builder(ctx))
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(tap);
        try {
            nm.notify(id, builder.build());
        } catch (SecurityException ignored) {
            /* Permission was revoked; nothing else to do. */
        }
    }

    private static PendingIntent alarmFor(Context ctx, int id) {
        return PendingIntent.getBroadcast(
                ctx, id, new Intent(ctx, ReminderReceiver.class), pendingFlags());
    }

    @JavascriptInterface
    public void schedule(final String title, final String body, final int minutes) {
        final long when = System.currentTimeMillis() + Math.max(15, minutes) * 60000L;
        activity.runOnUiThread(() -> {
            AlarmManager am = (AlarmManager) activity.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent intent = new Intent(activity, ReminderReceiver.class);
            intent.putExtra("title", title);
            intent.putExtra("body", body);
            intent.putExtra("id", NOTICE_ID);
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when,
                    PendingIntent.getBroadcast(activity, ALARM_ID, intent, pendingFlags()));
        });
    }

    /* JSON array of { at, title, body } describing the start of each window. */
    @JavascriptInterface
    public void scheduleCheckins(final String json) {
        activity.runOnUiThread(() -> {
            AlarmManager am = (AlarmManager) activity.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            for (int i = 0; i < CHECKIN_COUNT; i++) {
                am.cancel(alarmFor(activity, CHECKIN_BASE + i));
            }
            try {
                JSONArray plan = new JSONArray(json);
                for (int i = 0; i < plan.length() && i < CHECKIN_COUNT; i++) {
                    JSONObject slot = plan.getJSONObject(i);
                    long at = slot.optLong("at");
                    if (at <= System.currentTimeMillis()) continue;
                    Intent intent = new Intent(activity, ReminderReceiver.class);
                    intent.putExtra("title", slot.optString("title"));
                    intent.putExtra("body", slot.optString("body"));
                    intent.putExtra("id", CHECKIN_BASE + i);
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at,
                            PendingIntent.getBroadcast(
                                    activity, CHECKIN_BASE + i, intent, pendingFlags()));
                }
            } catch (JSONException ignored) {
                /* Nothing readable to schedule. */
            }
        });
    }

    @JavascriptInterface
    public void cancel() {
        activity.runOnUiThread(() -> {
            AlarmManager am = (AlarmManager) activity.getSystemService(Context.ALARM_SERVICE);
            NotificationManager nm = activity.getSystemService(NotificationManager.class);
            if (am != null) {
                am.cancel(alarmFor(activity, ALARM_ID));
                for (int i = 0; i < CHECKIN_COUNT; i++) {
                    am.cancel(alarmFor(activity, CHECKIN_BASE + i));
                }
            }
            if (nm != null) {
                nm.cancel(NOTICE_ID);
                for (int i = 0; i < CHECKIN_COUNT; i++) {
                    nm.cancel(CHECKIN_BASE + i);
                }
            }
        });
    }

    /* A one-minute test with its own ids, so it cannot replace a real alarm. */
    @JavascriptInterface
    public void testIn(final int minutes) {
        final long when = System.currentTimeMillis() + Math.max(1, minutes) * 60000L;
        activity.runOnUiThread(() -> {
            AlarmManager am = (AlarmManager) activity.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent intent = new Intent(activity, ReminderReceiver.class);
            intent.putExtra("title", "Sprite Hollow test");
            intent.putExtra("body", "Reminders are working. This is the one-minute test.");
            intent.putExtra("id", TEST_NOTICE_ID);
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when,
                    PendingIntent.getBroadcast(activity, TEST_ALARM_ID, intent, pendingFlags()));
        });
    }

    @JavascriptInterface
    public boolean allowed() {
        return allowed(activity);
    }

    @JavascriptInterface
    public void ask() {
        if (Build.VERSION.SDK_INT >= 33 && !allowed(activity)) {
            activity.runOnUiThread(() -> activity.requestPermissions(
                    new String[]{PERMISSION}, REQUEST_ID));
        }
    }

    @JavascriptInterface
    public void test() {
        show(activity, "Sprite Hollow", "Reminders are on. Your sprites will nudge you.");
    }
}

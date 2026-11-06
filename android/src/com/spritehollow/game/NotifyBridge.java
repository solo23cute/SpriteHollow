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

/* Posts the care and check-in reminders that the web layer prepares on the way
   out. A single alarm is enough: the summary is rewritten every time the app is
   backgrounded, and opening the app clears it again. */
public class NotifyBridge {

    static final String CHANNEL = "sprite-reminders";
    private static final int ALARM_ID = 4107;
    private static final int NOTICE_ID = 4108;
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
        ensureChannel(ctx);
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm == null) return;
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent tap = PendingIntent.getActivity(ctx, NOTICE_ID, open, pendingFlags());
        Notification.Builder builder = new Notification.Builder(ctx, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(tap);
        try {
            nm.notify(NOTICE_ID, builder.build());
        } catch (SecurityException ignored) {
            /* Permission was revoked; nothing else to do. */
        }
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
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when,
                    PendingIntent.getBroadcast(activity, ALARM_ID, intent, pendingFlags()));
        });
    }

    @JavascriptInterface
    public void cancel() {
        activity.runOnUiThread(() -> {
            AlarmManager am = (AlarmManager) activity.getSystemService(Context.ALARM_SERVICE);
            if (am != null) {
                am.cancel(PendingIntent.getBroadcast(
                        activity, ALARM_ID, new Intent(activity, ReminderReceiver.class), pendingFlags()));
            }
            NotificationManager nm = activity.getSystemService(NotificationManager.class);
            if (nm != null) nm.cancel(NOTICE_ID);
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

package com.spritehollow.game;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* Fires while the app is closed and posts the reminder text the web layer saved. */
public class ReminderReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String title = intent.getStringExtra("title");
        String body = intent.getStringExtra("body");
        int id = intent.getIntExtra("id", 4108);
        NotifyBridge.show(
                ctx,
                title == null ? "Sprite Hollow" : title,
                body == null ? "Your sprites could use some care." : body,
                id > 0 ? id : 4108);
    }
}

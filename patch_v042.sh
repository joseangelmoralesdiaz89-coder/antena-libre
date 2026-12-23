#!/usr/bin/env bash
set -e
mkdir -p android/app/src/main/java/com/antenalibre/app src/web/js

cat <<'JAVA' > android/app/src/main/java/com/antenalibre/app/SignalWatchService.java
package com.antenalibre.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.telephony.CellInfo;
import android.telephony.CellInfoLte;
import android.telephony.TelephonyManager;
import java.util.List;

public class SignalWatchService extends Service {
    public static final String CHANNEL_ID = "antena_libre_watch";
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean lastHasSignal = false;
    private int lastDbm = -999;

    private final Runnable pollTask = new Runnable() {
        @Override public void run() {
            checkSignal();
            handler.postDelayed(this, 30000L);
        }
    };

    @Override public void onCreate() {
        super.onCreate();
        createChannel();
        startForeground(1041, buildNotif("Antena Libre", "Vigilando señal 4G/LTE en segundo plano...", false));
        handler.post(pollTask);
    }

    private void checkSignal() {
        try {
            TelephonyManager tm = (TelephonyManager) getSystemService(TELEPHONY_SERVICE);
            if (tm == null) return;
            List<CellInfo> cells = tm.getAllCellInfo();
            boolean active = false;
            int bestDbm = -140;
            if (cells != null) {
                for (CellInfo c : cells) {
                    if (c.isRegistered()) {
                        active = true;
                        if (c instanceof CellInfoLte) {
                            int dbm = ((CellInfoLte) c).getCellSignalStrength().getDbm();
                            if (dbm > bestDbm) bestDbm = dbm;
                        }
                    }
                }
            }
            if (active && (!lastHasSignal || (bestDbm - lastDbm) >= 8)) {
                notifyReturn(bestDbm);
            }
            lastHasSignal = active;
            lastDbm = bestDbm;
        } catch (SecurityException ignored) {}
    }

    private void notifyReturn(int dbm) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        String msg = dbm > -140 ? "Volvió señal (" + dbm + " dBm). Buen momento para datos." : "Volvió la señal celular.";
        nm.notify(1042, buildNotif("Señal disponible", msg, true));
    }

    private Notification buildNotif(String title, String text, boolean sound) {
        Intent i = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(this, CHANNEL_ID)
            : new Notification.Builder(this);
        b.setContentTitle(title).setContentText(text).setSmallIcon(android.R.drawable.stat_sys_data_usb).setContentIntent(pi);
        if (sound) {
            Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            b.setSound(uri).setAutoCancel(true);
        } else {
            b.setOngoing(true);
        }
        return b.build();
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Vigilante de señal", NotificationManager.IMPORTANCE_DEFAULT);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) { return START_STICKY; }
    @Override public void onDestroy() { handler.removeCallbacks(pollTask); super.onDestroy(); }
    @Override public IBinder onBind(Intent intent) { return null; }
}
JAVA
echo "Creado SignalWatchService.java"

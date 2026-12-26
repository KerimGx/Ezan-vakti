package tr.cihangir.oyun;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** Zamanı gelen yerel bildirimi gösterir (yalnızca oyuncu ayarlardan açtıysa kurulur). */
public class Haberci extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent n) {
        String m = n.getStringExtra("m");
        if (m == null || m.length() == 0) return;
        NotificationManager y = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            y.createNotificationChannel(new NotificationChannel("krallik", "Krallık haberleri", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, "krallik");
        } else b = new Notification.Builder(c);
        PendingIntent ac = PendingIntent.getActivity(c, 0, new Intent(c, Ana.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        b.setSmallIcon(R.drawable.bildirim).setColor(0xFFD9B25A).setContentTitle("Cihangir").setContentText(m).setContentIntent(ac).setAutoCancel(true);
        y.notify(n.getIntExtra("i", 0), b.build());
    }
}

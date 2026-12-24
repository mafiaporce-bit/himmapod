package com.jpsums.himma

import android.Manifest
import android.app.Activity
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.os.Build
import android.os.SystemClock
import android.telephony.SmsManager
import android.telephony.SubscriptionManager
import org.json.JSONObject

/**
 * Sends one text message after the person heard it read back and said yes (the page asks; see src/messages.js).
 * Himmapod only sends: it has no permission to read or receive messages.
 * Extra limits here, whatever the page asks: full international numbers only, no locked phone, at most 5 in 5 minutes, never the same request twice.
 */
class Sms(private val a: MainActivity) {
    private val times = ArrayDeque<Long>()
    private val used = HashSet<String>()

    /** "ok" = can send, "ask" = needs the permission, "none" = this device can't send SMS */
    fun state(): String = when {
        !a.packageManager.hasSystemFeature(PackageManager.FEATURE_TELEPHONY) -> "none"
        a.checkSelfPermission(Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED -> "ok"
        else -> "ask"
    }

    private fun tell(id: String, ok: Boolean) { a.js("HimmaNative.onSms(${JSONObject.quote(id)},$ok)") }

    @Suppress("DEPRECATION")
    private fun manager(): SmsManager {
        var sub = SubscriptionManager.getDefaultSmsSubscriptionId()
        if (sub == SubscriptionManager.INVALID_SUBSCRIPTION_ID) sub = SubscriptionManager.getDefaultSubscriptionId()
        val has = sub != SubscriptionManager.INVALID_SUBSCRIPTION_ID
        if (Build.VERSION.SDK_INT >= 31) {
            val m = a.getSystemService(SmsManager::class.java)
            return if (has) m.createForSubscriptionId(sub) else m
        }
        return if (has) SmsManager.getSmsManagerForSubscriptionId(sub) else SmsManager.getDefault()
    }

    /** Runs on the main thread. The page is told once: sent by the phone, or not. */
    fun send(number: String, text: String, id: String) {
        val now = SystemClock.elapsedRealtime()
        while (times.isNotEmpty() && now - times.first() > 300_000L) times.removeFirst()
        if (!Regex("^\\+[1-9][0-9]{7,14}$").matches(number) || text.isBlank() || text.length > 1000 ||
            !Regex("^[A-Za-z0-9]{4,40}$").matches(id) || state() != "ok" || a.phoneLocked() || times.size >= 5) { tell(id, false); return }
        if (!used.add(id)) return
        times.addLast(now)
        val action = a.packageName + ".SMS_SENT." + id
        var receiver: BroadcastReceiver? = null
        try {
            val sms = manager()
            val parts = sms.divideMessage(text)
            var left = parts.size
            var good = true
            val r = object : BroadcastReceiver() {
                override fun onReceive(c: Context, i: Intent) {
                    if (resultCode != Activity.RESULT_OK) good = false
                    left -= 1
                    if (left <= 0) {
                        try { a.applicationContext.unregisterReceiver(this) } catch (_: Exception) { }
                        tell(id, good)
                    }
                }
            }
            receiver = r
            val filter = IntentFilter(action)
            if (Build.VERSION.SDK_INT >= 33) a.applicationContext.registerReceiver(r, filter, Context.RECEIVER_NOT_EXPORTED)
            else a.applicationContext.registerReceiver(r, filter)
            val done = ArrayList<PendingIntent>()
            for (n in 0 until parts.size) {
                done.add(PendingIntent.getBroadcast(a.applicationContext, n, Intent(action).setPackage(a.packageName), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_ONE_SHOT))
            }
            sms.sendMultipartTextMessage(number, null, parts, done, null)
        } catch (_: Exception) {
            receiver?.let { try { a.applicationContext.unregisterReceiver(it) } catch (_: Exception) { } }
            tell(id, false)
        }
    }
}

package com.jpsums.himma

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.AlarmClock
import android.provider.CalendarContract
import android.provider.ContactsContract.CommonDataKinds.Phone
import org.json.JSONObject

/**
 * Phone calls, one contact that the person picks, the phone's alarm and timer, and a new event in the calendar.
 * The page (src/calls.js) decides and shows; this only opens the phone's own apps. Nothing is stored, logged or sent.
 * Results: "ok" (opened), "none" (no such app on this phone), "bad" (not possible now, for example a locked phone).
 */
object Calls {
    /** "ok" = Himmapod may start a call by itself, "ask" = not allowed yet, "none" = this device has no phone. */
    fun state(a: MainActivity): String = when {
        !a.packageManager.hasSystemFeature(PackageManager.FEATURE_TELEPHONY) -> "none"
        a.checkSelfPermission(Manifest.permission.CALL_PHONE) == PackageManager.PERMISSION_GRANTED -> "ok"
        else -> "ask"
    }

    /**
     * "call" = the call was started, "dial" = the phone app is open with the number and the person presses the green button.
     * A short number (998, 999, 112 and all like them) is never called from here, also with a country code in front: only shown in the phone app.
     */
    fun call(a: MainActivity, number: String, self: Boolean): String {
        val n = number.filterIndexed { i, c -> c in '0'..'9' || (c == '+' && i == 0) }
        val d = n.filter { it in '0'..'9' }
        if (d.length < 3 || d.length > 15) return "bad"
        val core = (if (d.startsWith("00971")) d.drop(5) else if (d.startsWith("971")) d.drop(3) else d).trimStart('0')
        val uri = Uri.fromParts("tel", n, null)
        if (self && core.length >= 7 && state(a) == "ok" && open(a, Intent(Intent.ACTION_CALL, uri)) == "ok") return "call"
        return if (open(a, Intent(Intent.ACTION_DIAL, uri)) == "ok") "dial" else "none"
    }

    /** The phone's clock with an alarm. It has no date: the next time it is that hour, or the days "1,2,3" (0 = Sunday). */
    fun alarm(a: MainActivity, hour: Int, minute: Int, days: String, label: String): String {
        if (hour !in 0..23 || minute !in 0..59) return "bad"
        val i = Intent(AlarmClock.ACTION_SET_ALARM)
            .putExtra(AlarmClock.EXTRA_HOUR, hour).putExtra(AlarmClock.EXTRA_MINUTES, minute)
            .putExtra(AlarmClock.EXTRA_MESSAGE, label.take(60)).putExtra(AlarmClock.EXTRA_SKIP_UI, false)
        val list = ArrayList(days.split(',').mapNotNull { it.trim().toIntOrNull() }.filter { it in 0..6 }.distinct().map { it + 1 })   // Calendar.SUNDAY = 1
        if (list.isNotEmpty()) i.putExtra(AlarmClock.EXTRA_DAYS, list)
        return open(a, i)
    }

    fun timer(a: MainActivity, seconds: Int, label: String): String {
        if (seconds !in 1..86400) return "bad"
        return open(a, Intent(AlarmClock.ACTION_SET_TIMER).putExtra(AlarmClock.EXTRA_LENGTH, seconds)
            .putExtra(AlarmClock.EXTRA_MESSAGE, label.take(60)).putExtra(AlarmClock.EXTRA_SKIP_UI, false))
    }

    /** The calendar app opens with the event filled in. The person presses Save there, or not. No calendar permission is used. */
    fun event(a: MainActivity, title: String, begin: Long, end: Long, allDay: Boolean): String {
        if (title.isBlank() || begin <= 0L || end < begin) return "bad"
        return open(a, Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI)
            .putExtra(CalendarContract.Events.TITLE, title.take(120))
            .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, begin).putExtra(CalendarContract.EXTRA_EVENT_END_TIME, end)
            .putExtra(CalendarContract.EXTRA_EVENT_ALL_DAY, allDay))
    }

    /** Android's own contact list, for one phone number. It gives access to that one entry only, so no contacts permission is needed. */
    fun pick(): Intent = Intent(Intent.ACTION_PICK, Phone.CONTENT_URI)

    /** The entry that was picked: {"name":"...","number":"..."} or "" when it could not be read. */
    fun picked(a: MainActivity, uri: Uri?): String {
        if (uri == null) return ""
        return try {
            a.contentResolver.query(uri, arrayOf(Phone.DISPLAY_NAME, Phone.NUMBER), null, null, null)?.use {
                if (!it.moveToFirst()) "" else JSONObject().put("name", (it.getString(0) ?: "").take(80)).put("number", (it.getString(1) ?: "").take(40)).toString()
            } ?: ""
        } catch (_: Exception) { "" }
    }

    private fun open(a: MainActivity, i: Intent): String {
        if (!a.canLeave()) return "bad"
        return try { a.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); "ok" }
        catch (_: android.content.ActivityNotFoundException) { "none" }
        catch (_: Exception) { "bad" }
    }
}

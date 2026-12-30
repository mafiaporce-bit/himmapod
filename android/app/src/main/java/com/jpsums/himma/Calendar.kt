package com.jpsums.himma

import android.Manifest
import android.content.ContentUris
import android.content.Context
import android.content.pm.PackageManager
import android.provider.CalendarContract.Attendees
import android.provider.CalendarContract.Events
import android.provider.CalendarContract.Instances
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZoneOffset

/**
 * "My calendar" in Settings: reads the events of the next days from the phone's own calendars. Only reading:
 * nothing is added, changed or deleted, and nothing is stored, logged or sent from here.
 * The page keeps the names on the phone; the AI gets only the times.
 */
object PhoneCalendar {
    private const val MAX = 300

    fun allowed(c: Context) = c.checkSelfPermission(Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED

    /**
     * [{"d":"2026-12-30","s":"10:00","ed":"2026-12-30","e":"11:00","a":false,"f":false,"t":"Dentist"}]
     * d and s = start, ed and e = end, a = all day (ed is then the last day), f = the person marked it as free.
     * "" = could not be read, so the page keeps what it had.
     */
    fun read(c: Context, days: Int): String {
        if (!allowed(c)) return ""
        return try {
            val zone = ZoneId.systemDefault()
            val today = LocalDate.now(zone)
            val from = today.atStartOfDay(zone).toInstant().toEpochMilli()
            val to = today.plusDays(days.coerceIn(1, 14).toLong()).atStartOfDay(zone).toInstant().toEpochMilli()
            // Instances, not Events: a repeating event comes once for every time it happens
            val uri = Instances.CONTENT_URI.buildUpon().also { ContentUris.appendId(it, from); ContentUris.appendId(it, to) }.build()
            val cols = arrayOf(Instances.BEGIN, Instances.END, Instances.ALL_DAY, Instances.TITLE, Instances.AVAILABILITY, Instances.STATUS, Instances.SELF_ATTENDEE_STATUS)
            val out = JSONArray()
            val cur = c.contentResolver.query(uri, cols, "${Instances.VISIBLE} = 1", null, "${Instances.BEGIN} ASC") ?: return ""
            cur.use {
                while (it.moveToNext() && out.length() < MAX) {
                    if (!it.isNull(5) && it.getInt(5) == Events.STATUS_CANCELED) continue
                    if (!it.isNull(6) && it.getInt(6) == Attendees.ATTENDEE_STATUS_DECLINED) continue
                    val allDay = it.getInt(2) == 1
                    val z: ZoneId = if (allDay) ZoneOffset.UTC else zone   // Android keeps all-day events at midnight UTC
                    val a = Instant.ofEpochMilli(it.getLong(0)).atZone(z)
                    val endMs = maxOf(it.getLong(1), it.getLong(0))
                    val b = Instant.ofEpochMilli(if (allDay) maxOf(endMs - 1, it.getLong(0)) else endMs).atZone(z)
                    if (allDay && b.toLocalDate() < today) continue   // yesterday's all-day event also touches today in this time zone
                    out.put(JSONObject().put("d", a.toLocalDate().toString()).put("s", hm(a.hour, a.minute)).put("ed", b.toLocalDate().toString()).put("e", hm(b.hour, b.minute))
                        .put("a", allDay).put("f", !it.isNull(4) && it.getInt(4) == Events.AVAILABILITY_FREE).put("t", (it.getString(3) ?: "").take(120)))
                }
            }
            out.toString()
        } catch (_: Exception) { "" }
    }

    private fun hm(h: Int, m: Int) = String.format(java.util.Locale.US, "%02d:%02d", h, m)
}

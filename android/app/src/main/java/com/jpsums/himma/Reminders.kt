package com.jpsums.himma

import android.app.AlarmManager
import android.app.KeyguardManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.UserManager
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.ZoneId

// ---------- the rules (no Android in here, so they can be tested on a computer) ----------

/** One reminder on one day. due (ms) = "in 10 minutes": it replaces date and time as the moment to show. */
data class RemItem(val id: String, val date: String, val time: String, val due: Long = 0)
/** A button tapped in a notification, kept until the page takes it. */
data class RemAnswer(val id: String, val date: String, val time: String, val act: String, val at: Long, val due: Long = 0)
data class RemPlan(val items: List<RemItem> = emptyList(), val until: String = "", val more: Boolean = false, val inApp: Boolean = false)
/** fired = what was shown already. seen + zone = up to which moment, on which clock, everything was handled. renewed = the "until" the last note was for. */
data class RemState(val plan: RemPlan = RemPlan(), val answers: List<RemAnswer> = emptyList(), val fired: Map<String, RemItem> = emptyMap(),
                    val seen: Long = 0, val zone: String = "", val renewed: String = "")
data class RemStep(val state: RemState, val show: List<RemItem>, val renew: Boolean)

object RemCore {
    const val MAX = 500
    const val LATE = 60 * 60_000L
    const val LATER = 10 * 60_000L

    /** null = not usable (bad date or time) */
    fun item(id: String, date: String, time: String, due: Long): RemItem? = try {
        LocalDate.parse(date); LocalTime.parse(time)
        if (id.isBlank() || id.length > 300 || time.length != 5) null else RemItem(id, date, time, maxOf(0L, due))
    } catch (_: Exception) { null }

    fun zone(name: String, other: ZoneId): ZoneId = try { ZoneId.of(name) } catch (_: Exception) { other }

    fun moment(i: RemItem, z: ZoneId): Long =
        if (i.due > 0) i.due else LocalDateTime.of(LocalDate.parse(i.date), LocalTime.parse(i.time)).atZone(z).toInstant().toEpochMilli()

    private fun samePlace(i: RemItem, date: String, time: String) = i.date == date && i.time == time

    /** Shown before? A "later" with a newer moment counts as not shown yet. A change of time zone never shows it twice. */
    fun wasShown(i: RemItem, fired: Map<String, RemItem>): Boolean = fired[i.id].let { it != null && samePlace(it, i.date, i.time) && i.due <= it.due }

    /** Answers the page did not take yet: a done one goes away, a "later" keeps its new moment. */
    fun withAnswers(items: List<RemItem>, answers: List<RemAnswer>): List<RemItem> {
        if (answers.isEmpty()) return items
        val by = answers.associateBy { it.id }
        return items.mapNotNull { i ->
            val a = by[i.id]
            if (a == null || !samePlace(i, a.date, a.time)) i
            else if (a.act == "done") null
            else i.copy(due = maxOf(i.due, a.due))
        }
    }

    /** What must be shown now: not handled before (on the clock of that time), and at most 60 minutes late. */
    fun due(s: RemState, now: Long, z: ZoneId): List<RemItem> {
        val was = zone(s.zone, z); val seen = minOf(s.seen, now)
        return s.plan.items.filter { i ->
            val m = moment(i, z)
            m <= now && now - m <= LATE && !wasShown(i, s.fired) && moment(i, was) > seen
        }
    }

    /** The next reminder after now. */
    fun nextItem(s: RemState, now: Long, z: ZoneId): Long? =
        s.plan.items.filter { !wasShown(it, s.fired) }.map { moment(it, z) }.filter { it > now }.minOrNull()

    /** 10:00 on the day after "until". If the phone was off then: the next 10:00. */
    fun renewAt(until: String, now: Long, z: ZoneId): Long? = try {
        val today = Instant.ofEpochMilli(now).atZone(z).toLocalDate()
        var d = maxOf(LocalDate.parse(until).plusDays(1), today)
        if (d.atTime(10, 0).atZone(z).toInstant().toEpochMilli() < now - LATE) d = d.plusDays(1)
        d.atTime(10, 0).atZone(z).toInstant().toEpochMilli()
    } catch (_: Exception) { null }

    /** When to wake up next (null = nothing left). */
    fun next(s: RemState, now: Long, z: ZoneId): Long? =
        nextItem(s, now, z) ?: if (s.plan.more && s.renewed != s.plan.until) renewAt(s.plan.until, now, z) else null

    private fun finish(s: RemState, show: List<RemItem>, now: Long, z: ZoneId): RemStep {
        val t = s.copy(fired = s.fired + show.associateBy { it.id }, seen = now, zone = z.id)
        val renew = t.plan.more && t.renewed != t.plan.until && nextItem(t, now, z) == null && (renewAt(t.plan.until, now, z) ?: Long.MAX_VALUE) <= now
        return RemStep(if (renew) t.copy(renewed = t.plan.until) else t, show, renew)
    }

    /** The alarm, a restart, a new clock: show what is due. */
    fun tick(s: RemState, now: Long, z: ZoneId): RemStep = finish(s, due(s, now, z), now, z)

    /** A new plan: first what was due in the old one and is unchanged in the new one, then the new one counts from now on. */
    fun replace(s: RemState, plan: RemPlan, now: Long, z: ZoneId): RemStep {
        val items = withAnswers(plan.items.distinctBy { it.id }.take(MAX), s.answers)
        val by = items.associateBy { it.id }
        // unchanged = the same day and time; a "later" whose moment has just passed may come without its due
        val show = due(s, now, z).filter { o -> by[o.id].let { it != null && samePlace(it, o.date, o.time) && (it.due == o.due || (it.due == 0L && o.due <= now)) } }
        val fired = s.fired.filter { (id, f) -> by[id].let { it != null && wasShown(it, mapOf(id to f)) } }
        return finish(s.copy(plan = plan.copy(items = items), fired = fired), show, now, z)
    }

    /** A button was tapped. null = that reminder is not in the plan any more (or was moved). */
    fun answer(s: RemState, id: String, date: String, time: String, act: String, now: Long): RemState? {
        if (s.plan.items.none { it.id == id && samePlace(it, date, time) }) return null
        val a = RemAnswer(id, date, time, act, now, if (act == "later") now + LATER else 0)
        // the stored plan changes too, so it stays right after the page took the answer
        return s.copy(plan = s.plan.copy(items = withAnswers(s.plan.items, listOf(a))), answers = s.answers.filter { it.id != id } + a)
    }
}

// ---------- the phone ----------

/**
 * Real phone reminders: they come with the app closed, without internet, and after a restart. The page sends
 * the plan, the phone sets one alarm at a time. Before the first unlock after a restart only ids, dates and
 * times can be read, never titles. Nothing is logged and nothing is sent anywhere.
 */
object Reminders {
    private const val CHANNEL = "himma_reminders"
    private const val NOTE = 21                 // one number for all; the tag tells them apart
    private const val TEST = "rem-test"
    private const val RENEW = "rem-renew"
    private const val LOOK = "himma_look"
    const val OPEN = "rem_open"
    private const val ALARM = "com.jpsums.himma.REM_ALARM"
    private const val DONE = "com.jpsums.himma.REM_DONE"
    private const val LATER = "com.jpsums.himma.REM_LATER"
    private const val TESTING = "com.jpsums.himma.REM_TEST"
    private const val GUARD = "com.jpsums.himma.REM_GUARD"
    private const val GUARD_MS = 15_000L
    private const val GUARD_MAX = 40             // 10 minutes

    private data class Texts(val channel: String = "Reminders", val hidden: String = "You have a reminder from Himma",
                             val done: String = "Done", val later: String = "In 10 minutes", val renew: String = "Open Himma to keep your reminders coming")

    // read once per process; every change is written at once
    private var loaded = false
    private var on = false
    private var st = RemState()
    private var tx = Texts()
    private var lastPlan: String? = null        // the same plan again: nothing to do
    private var armed: Long? = -1L              // -1 = not known (a new process: "Force stop" removes alarms)
    private var armedExact = false
    private var watching = false
    private val onPage = LinkedHashMap<String, RemItem>()   // the page showed its own card for these; not answered yet, as far as the phone knows
    private val main by lazy { Handler(Looper.getMainLooper()) }
    /** The last state the page knows. */
    @Volatile var told = ""

    private inline fun <T> safe(other: T, f: () -> T): T = try { f() } catch (_: Throwable) { other }

    private fun nm(c: Context) = c.getSystemService(NotificationManager::class.java)
    private fun open(c: Context) = c.createDeviceProtectedStorageContext().getSharedPreferences("himma_rem", Context.MODE_PRIVATE)
    private fun unlockedOnce(c: Context) = c.getSystemService(UserManager::class.java).isUserUnlocked
    private fun titles(c: Context) = c.getSharedPreferences("himma_rem_text", Context.MODE_PRIVATE)   // only after the first unlock

    // ---------- storage ----------
    private fun JSONObject.str(k: String): String = if (isNull(k)) "" else optString(k, "")
    private fun JSONArray?.objects(): List<JSONObject> = if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }
    private fun items(a: JSONArray?) = a.objects().mapNotNull { RemCore.item(it.str("id"), it.str("date"), it.str("time"), it.optLong("due", 0L)) }
    private fun json(i: RemItem) = JSONObject().put("id", i.id).put("date", i.date).put("time", i.time).apply { if (i.due > 0) put("due", i.due) }
    private fun json(a: RemAnswer) = JSONObject().put("id", a.id).put("date", a.date).put("time", a.time).put("act", a.act).put("at", a.at)
        .apply { if (a.act == "later") put("due", a.due) }
    private fun json(l: List<JSONObject>) = JSONArray().apply { l.forEach { put(it) } }
    private fun texts(o: JSONObject?): Texts {
        val d = Texts(); if (o == null) return d
        fun s(k: String, other: String) = o.str(k).take(200).ifBlank { other }
        return Texts(s("channel", d.channel), s("private", d.hidden), s("done", d.done), s("later", d.later), s("renew", d.renew))
    }

    private fun load(c: Context) {
        if (loaded) return
        val p = open(c)
        on = p.getBoolean("on", false)
        safe(Unit) {
            val o = JSONObject(p.getString("state", "{}") ?: "{}")
            tx = texts(o.optJSONObject("texts"))
            st = RemState(
                RemPlan(items(o.optJSONArray("items")), o.str("until"), o.optBoolean("more"), o.optBoolean("inApp")),
                o.optJSONArray("answers").objects().map { RemAnswer(it.str("id"), it.str("date"), it.str("time"), it.str("act"), it.optLong("at"), it.optLong("due", 0L)) },
                items(o.optJSONArray("fired")).associateBy { it.id }, o.optLong("seen", 0L), o.str("zone"), o.str("renewed"))
        }
        loaded = true
    }

    /** commit, not apply: a receiver's process may end right after it. */
    private fun save(c: Context) {
        val o = JSONObject()
            .put("texts", JSONObject().put("channel", tx.channel).put("private", tx.hidden).put("done", tx.done).put("later", tx.later).put("renew", tx.renew))
            .put("until", st.plan.until).put("more", st.plan.more).put("inApp", st.plan.inApp)
            .put("items", json(st.plan.items.map { json(it) })).put("answers", json(st.answers.map { json(it) }))
            .put("fired", json(st.fired.values.map { json(it) })).put("seen", st.seen).put("zone", st.zone).put("renewed", st.renewed)
        open(c).edit().putBoolean("on", on).putString("state", o.toString()).commit()
    }

    // ---------- what the page asks ----------
    fun allowed(c: Context): Boolean = safe(false) {
        nm(c).areNotificationsEnabled() && (Build.VERSION.SDK_INT < 33 ||
            c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)
    }
    private fun exact(c: Context): Boolean = safe(false) { Build.VERSION.SDK_INT < 31 || c.getSystemService(AlarmManager::class.java).canScheduleExactAlarms() }

    @Synchronized fun state(c: Context): String {
        safe(Unit) { load(c) }
        val open = safe(true) { nm(c).getNotificationChannel(CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE }
        return JSONObject().put("api", 1).put("on", on).put("allowed", allowed(c)).put("exact", exact(c)).put("channel", open).toString()
    }

    @Synchronized fun setOn(c: Context, want: Boolean) = safe(Unit) {
        load(c)
        if (want) { if (!on) { on = true; st = st.copy(seen = System.currentTimeMillis()) }; channel(c); save(c); return@safe }
        val ids = st.fired.keys
        on = false; lastPlan = null
        st = RemState(answers = st.answers)     // answers the page did not take yet are not lost
        save(c)
        safe(Unit) { arm(c, true) }
        safe(Unit) { alarms(c).cancel(alarmIntent(c, TESTING)); alarms(c).cancel(alarmIntent(c, GUARD)) }
        onPage.clear()
        ids.forEach { cancel(c, tag(it)) }
        safe(Unit) { nm(c).activeNotifications.filter { it.id == NOTE }.forEach { cancel(c, it.tag) } }
        cancel(c, TEST); cancel(c, RENEW)
        titles(c).edit().clear().commit()
    }

    @Synchronized fun plan(c: Context, raw: String) = safe(Unit) {
        load(c)
        if (!on) return@safe
        if (raw == lastPlan) { tick(c, false); return@safe }
        val o = JSONObject(raw)
        val list = (o.optJSONArray("items") ?: return@safe).objects().take(RemCore.MAX)
        val names = JSONObject()
        for (i in list) names.put(i.str("id"), JSONArray().put(i.str("title").take(300)).put(i.str("body").take(1000)))
        titles(c).edit().putString("t", names.toString()).commit()
        tx = texts(o.optJSONObject("texts"))
        channel(c)
        val before = st
        val step = RemCore.replace(st, RemPlan(items(json(list)), o.str("until"), o.optBoolean("more"), o.optBoolean("inApp")), System.currentTimeMillis(), ZoneId.systemDefault())
        st = step.state
        (before.fired.keys - st.fired.keys).forEach { cancel(c, tag(it)) }
        if (!st.plan.more || st.plan.until != before.plan.until) cancel(c, RENEW)
        show(c, step)
        save(c)
        lastPlan = raw
        refresh(c)
        arm(c, false)
    }

    /** The answers since the last call. The page has them now. */
    @Synchronized fun take(c: Context): String = safe("[]") {
        load(c)
        if (st.answers.isEmpty()) return@safe "[]"
        val out = json(st.answers.map { json(it) }).toString()
        st = st.copy(answers = emptyList()); lastPlan = null
        save(c)
        out
    }

    /** "Try it": one real reminder in 10 seconds, also with the app closed or the phone locked. */
    @Synchronized fun test(c: Context, raw: String) = safe(Unit) {
        load(c)
        val o = JSONObject(raw); val at = System.currentTimeMillis() + 10_000
        val time = Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalTime().toString().take(5)
        titles(c).edit().putString("test", JSONArray().put(o.str("title").take(300)).put(o.str("body").take(1000)).put(time).toString()).commit()
        cancel(c, TEST)
        wake(c, at, alarmIntent(c, TESTING))
    }

    /** The app came to the front: set the alarm again if Android removed it, show the full texts. */
    @Synchronized fun resume(c: Context) = safe(Unit) { load(c); if (on) { tick(c, false); refresh(c) }; if (shown(c).isNotEmpty()) watch(c) }

    // ---------- alarm ----------
    private fun alarms(c: Context) = c.getSystemService(AlarmManager::class.java)
    private const val FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    private fun own(c: Context, action: String) = Intent(c, ReminderReceiver::class.java).setAction(action).addFlags(Intent.FLAG_RECEIVER_FOREGROUND)
    private fun alarmIntent(c: Context, action: String): PendingIntent = PendingIntent.getBroadcast(c, 0, own(c, action), FLAGS)

    private fun wake(c: Context, at: Long, pi: PendingIntent) {
        if (exact(c)) try { alarms(c).setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); return } catch (_: SecurityException) { }
        alarms(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
    }

    /** One alarm: the next moment. Set again only when it changed. */
    private fun arm(c: Context, force: Boolean) {
        val at = if (on) RemCore.next(st, System.currentTimeMillis(), ZoneId.systemDefault()) else null
        val ex = exact(c)
        if (!force && armed == at && armedExact == ex) return
        armed = -1L
        val pi = alarmIntent(c, ALARM)
        if (at == null) alarms(c).cancel(pi) else wake(c, at, pi)
        armed = at; armedExact = ex
    }

    private fun tick(c: Context, force: Boolean) {
        val before = st
        val step = RemCore.tick(st, System.currentTimeMillis(), ZoneId.systemDefault())
        st = step.state
        show(c, step)   // first show, then save: ended in between, it is better shown again than lost
        if (force || step.show.isNotEmpty() || step.renew || before.zone != st.zone || before.seen > st.seen) save(c)
        arm(c, force)
    }

    // ---------- notifications ----------
    private fun tag(id: String) = "rem:$id"
    private fun cancel(c: Context, tag: String?) = safe(Unit) { nm(c).cancel(tag, NOTE) }
    private fun shown(c: Context) = safe(emptyList()) { nm(c).activeNotifications.filter { it.id == NOTE && it.tag != null } }
    private fun keyguard(c: Context) = c.getSystemService(KeyguardManager::class.java)
    /** Locked, or the screen is off on a phone with a PIN (Android may lock it some seconds later). */
    private fun locked(c: Context): Boolean = safe(true) {
        keyguard(c).isKeyguardLocked || (keyguard(c).isKeyguardSecure && !c.getSystemService(PowerManager::class.java).isInteractive)
    }

    /** The phone's own notification sound and vibration. A new language only changes the name. */
    private fun channel(c: Context) = safe(Unit) {
        val ch = NotificationChannel(CHANNEL, tx.channel, NotificationManager.IMPORTANCE_HIGH)
        ch.enableVibration(true); ch.lockscreenVisibility = Notification.VISIBILITY_PRIVATE
        nm(c).createNotificationChannel(ch)
    }

    /** "08:00" as this phone writes the time */
    private fun clock(c: Context, time: String): String = safe(time) {
        if (android.text.format.DateFormat.is24HourFormat(c)) time
        else android.text.format.DateFormat.getTimeFormat(c).format(java.util.Date(LocalDate.now().atTime(LocalTime.parse(time)).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()))
    }

    private fun openApp(c: Context, tag: String, id: String): Intent = Intent(c, MainActivity::class.java)
        .setData(Uri.parse("himma-rem:" + Uri.encode(tag))).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        .apply { if (id.isNotEmpty()) putExtra(OPEN, id) }

    /** Title, body and time of one notification; null = can't be read now (before the first unlock). */
    private fun words(c: Context, tag: String, i: RemItem, all: JSONObject?): Triple<String, String, String>? = safe(null) {
        if (tag == TEST) JSONArray(titles(c).getString("test", "") ?: "").let { Triple(it.getString(0), it.getString(1), it.getString(2)) }
        else all?.optJSONArray(i.id)?.let { Triple(it.getString(0), it.getString(1), i.time) }
    }
    private fun allTitles(c: Context): JSONObject? = safe(null) { if (unlockedOnce(c)) JSONObject(titles(c).getString("t", "{}") ?: "{}") else null }

    private fun base(c: Context) = Notification.Builder(c, CHANNEL).setSmallIcon(R.drawable.ic_notify).setCategory(Notification.CATEGORY_REMINDER).setShowWhen(false)

    private fun build(c: Context, tag: String, i: RemItem, locked: Boolean, all: JSONObject?, quiet: Boolean = false): Notification {
        val w = if (locked) null else words(c, tag, i, all)?.takeIf { it.first.isNotBlank() }
        val text = w?.let { listOf(clock(c, it.third), it.second).filter { s -> s.isNotBlank() }.joinToString(" · ") }
        val go = PendingIntent.getActivity(c, 0, openApp(c, tag, i.id), FLAGS)
        fun button(action: String, name: String): Notification.Action.Builder {
            val pi = if (action == DONE && locked && Build.VERSION.SDK_INT < 31) go   // older phones: unlock and open the app instead
                else PendingIntent.getBroadcast(c, 0, own(c, action).setData(Uri.parse("himma-rem:" + Uri.encode(tag)))
                    .putExtra("tag", tag).putExtra("id", i.id).putExtra("date", i.date).putExtra("time", i.time), FLAGS)
            return Notification.Action.Builder(null as Icon?, name, pi)
        }
        val done = button(DONE, tx.done)
        if (Build.VERSION.SDK_INT >= 31) done.setAuthenticationRequired(true)
        val b = base(c).setContentTitle(w?.first ?: tx.hidden).setContentIntent(go)
            .setOnlyAlertOnce(true)     // an update of a shown one is silent
            .addAction(done.build()).addAction(button(LATER, tx.later).build())
        if (quiet) b.setGroup(tag).setGroupAlertBehavior(Notification.GROUP_ALERT_SUMMARY)
        b.extras.putInt(LOOK, listOf(locked, w?.first, text, tx.hidden, tx.done, tx.later).hashCode())   // to see later if it must change
        // The private one holds nothing private. Public, so its buttons also show where Android hides private notifications.
        if (w == null) b.setVisibility(Notification.VISIBILITY_PUBLIC)
        else b.setContentText(text).setStyle(Notification.BigTextStyle().bigText(text))
            .setVisibility(Notification.VISIBILITY_PRIVATE).setPublicVersion(base(c).setContentTitle(tx.hidden).build())
        return b.build()
    }

    private fun show(c: Context, step: RemStep) {
        if (step.show.isNotEmpty()) {
            val lock = locked(c); val all = allTitles(c)
            val page = MainActivity.instance?.get()?.takeIf { st.plan.inApp && !lock && it.pageInFront() }
            for (i in step.show) safe(Unit) {
                if (page != null) JSONObject.quote(i.id).also { onPage[i.id] = i }.let { page.js("HimmaNative.onReminderDue&&HimmaNative.onReminderDue($it)") }
                else nm(c).notify(tag(i.id), NOTE, build(c, tag(i.id), i, lock, all))
            }
            if (page == null) { watch(c); if (!lock) guard(c, 0) }
        }
        if (step.renew) safe(Unit) {    // gentle: no sound (a group that only its missing summary may ring for)
            nm(c).notify(RENEW, NOTE, base(c).setContentTitle(tx.renew).setStyle(Notification.BigTextStyle().setBigContentTitle(tx.renew))
                .setContentIntent(PendingIntent.getActivity(c, 0, openApp(c, RENEW, ""), FLAGS)).setAutoCancel(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC).setGroup(RENEW).setGroupAlertBehavior(Notification.GROUP_ALERT_SUMMARY).build())
        }
    }

    /** Silently brings what is still on the screen up to date: new words, or private while the phone is locked. */
    @Synchronized private fun refresh(c: Context, lock: Boolean = locked(c)): Unit = safe(Unit) {
        val all = allTitles(c)
        val change = shown(c).mapNotNull { n ->
            val i = if (n.tag == TEST) RemItem("", "", "") else st.fired[n.tag.removePrefix("rem:")] ?: return@mapNotNull null
            val b = build(c, n.tag, i, lock, all)
            if (b.extras.getInt(LOOK) == n.notification.extras.getInt(LOOK)) null else n.tag to b
        }
        change.take(4).forEach { (tag, b) -> nm(c).notify(tag, NOTE, b) }
        if (!lock && change.isNotEmpty()) guard(c, 0)
        if (change.size > 4) main.postDelayed({ refresh(c) }, 1200)     // Android drops more than about 5 updates a second
    }

    /** The person left the app. A reminder that only the page showed, and that nobody answered, goes on as a notification. */
    fun leave(c: Context) { safe(Unit) { main.postDelayed({ if (!MainActivity.inForeground) left(c) }, 1500) } }   // first the page sends what was just answered
    @Synchronized fun left(c: Context) = safe(Unit) {
        val now = System.currentTimeMillis()
        val open = onPage.values.filter { o -> st.plan.items.any { it.id == o.id && it.date == o.date && it.time == o.time && it.due <= now } }
        onPage.clear()
        if (!on || open.isEmpty()) return@safe
        val lock = locked(c); val all = allTitles(c)
        // the person is still using the phone: quiet. The screen went off by itself: it rings, maybe nobody was there.
        for (i in open) safe(Unit) { nm(c).notify(tag(i.id), NOTE, build(c, tag(i.id), i, lock, all, quiet = !lock)) }
        watch(c); if (!lock) guard(c, 0)
    }

    /**
     * Android may not tell a sleeping app that the screen was locked. So while a full text is on the screen a short
     * alarm looks every 15 seconds: locked (or after 10 minutes) = only the private text. A tap still opens the reminder.
     */
    private fun guard(c: Context, step: Int) = safe(Unit) {
        val at = System.currentTimeMillis() + GUARD_MS
        val pi = PendingIntent.getBroadcast(c, 0, own(c, GUARD).putExtra("step", step.toString()), FLAGS)
        if (exact(c)) try { alarms(c).setExact(AlarmManager.RTC_WAKEUP, at, pi); return@safe } catch (_: SecurityException) { }
        alarms(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
    }
    private fun guarded(c: Context, step: Int) {
        if (shown(c).none { it.tag != RENEW }) return
        val lock = locked(c)
        if (!lock && MainActivity.inForeground) guard(c, step)
        else if (lock || step >= GUARD_MAX) refresh(c, true)
        else guard(c, step + 1)
    }

    /** While this process lives: full texts after unlocking, private ones when the screen goes off. */
    private fun watch(c: Context) {
        if (watching) return
        val app = c.applicationContext
        val r = object : BroadcastReceiver() {
            override fun onReceive(x: Context, i: Intent) = safe(Unit) { if (i.action == Intent.ACTION_USER_PRESENT) refresh(app, false) else refresh(app) }
        }
        val f = IntentFilter(Intent.ACTION_SCREEN_OFF).apply { addAction(Intent.ACTION_SCREEN_ON); addAction(Intent.ACTION_USER_PRESENT) }
        safe(Unit) {
            if (Build.VERSION.SDK_INT >= 33) app.registerReceiver(r, f, Context.RECEIVER_NOT_EXPORTED) else app.registerReceiver(r, f)
            watching = true
        }
    }

    // ---------- alarm, buttons and news from Android ----------
    @Synchronized fun receive(c: Context, i: Intent) {
        load(c)
        when (i.action) {
            DONE, LATER -> answer(c, i)
            TESTING -> { channel(c); val lock = locked(c); nm(c).notify(TEST, NOTE, build(c, TEST, RemItem("", "", ""), lock, null)); watch(c); if (!lock) guard(c, 0) }
            GUARD -> guarded(c, i.getStringExtra("step")?.toIntOrNull() ?: 0)
            ALARM, Intent.ACTION_LOCKED_BOOT_COMPLETED, Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED, AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED ->
                if (on) { tick(c, true); if (i.action != ALARM) refresh(c) }
        }
    }

    private fun answer(c: Context, i: Intent) {
        val tag = i.getStringExtra("tag") ?: return
        if (tag == TEST) { cancel(c, TEST); return }
        val id = i.getStringExtra("id") ?: return
        val done = i.action == DONE
        if (done && Build.VERSION.SDK_INT < 31 && keyguard(c).isKeyguardLocked) { c.startActivity(openApp(c, tag, id)); return }
        val s = if (on) RemCore.answer(st, id, i.getStringExtra("date") ?: "", i.getStringExtra("time") ?: "", if (done) "done" else "later", System.currentTimeMillis()) else null
        if (s != null) { st = s; lastPlan = null; save(c) }
        cancel(c, tag)
        if (s == null) return
        arm(c, false)
        MainActivity.instance?.get()?.js("HimmaNative.onReminderAnswer&&HimmaNative.onReminderAnswer()")
    }
}

/** Not exported: only Android itself and this app can reach it. */
class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) { try { Reminders.receive(c, i) } catch (_: Throwable) { } }
}

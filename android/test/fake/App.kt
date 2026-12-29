package android.app
import android.content.*
class AlarmManager { fun canScheduleExactAlarms() = World.exact
  fun setExactAndAllowWhileIdle(t: Int, at: Long, p: PendingIntent) { if (!World.exact) throw SecurityException(); World.sets++; World.alarms[p.key] = Triple(at, true, p) }
  fun setAndAllowWhileIdle(t: Int, at: Long, p: PendingIntent) { World.sets++; World.alarms[p.key] = Triple(at, false, p) }
  fun setExact(t: Int, at: Long, p: PendingIntent) { if (!World.exact) throw SecurityException(); World.alarms[p.key] = Triple(at, true, p) }
  fun cancel(p: PendingIntent) { World.alarms.remove(p.key) }
  companion object { const val RTC_WAKEUP = 0; const val ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED = "exact" } }
class KeyguardManager { val isKeyguardLocked get() = World.locked; val isKeyguardSecure get() = World.secure }
class PendingIntent(val kind: String, val i: Intent, val flags: Int) { val key get() = "$kind/${i.k?.simpleName}/${i.action}/${i.data}"
  companion object { const val FLAG_UPDATE_CURRENT = 1; const val FLAG_IMMUTABLE = 2; fun getBroadcast(c: Context, r: Int, i: Intent, f: Int) = PendingIntent("b", i, f); fun getActivity(c: Context, r: Int, i: Intent, f: Int) = PendingIntent("a", i, f) } }
class NotificationChannel(val id: String, val name: String, var importance: Int) { var lockscreenVisibility = 0; fun enableVibration(b: Boolean) {} }
class NotificationManager { fun areNotificationsEnabled() = World.enabled; fun getNotificationChannel(i: String) = World.channel; fun createNotificationChannel(c: NotificationChannel) { World.channel = c }
  val activeNotifications get() = World.notes.map { android.service.notification.StatusBarNotification(it.key, 21, it.value) }.toTypedArray()
  fun notify(t: String, id: Int, n: Notification) { if (!World.enabled || !World.perm) return; World.log += (if (t in World.notes && n.once) "silent " else "RING ") + t + " " + n.title; World.notes[t] = n }
  fun cancel(t: String?, id: Int) { if (World.notes.remove(t) != null) World.log += "cancel $t" }
  companion object { const val IMPORTANCE_HIGH = 4; const val IMPORTANCE_NONE = 0 } }
class Notification { var title: String? = null; var text: String? = null; var vis = 0; var pub: Notification? = null; var once = false; val acts = mutableListOf<Action>(); var go: PendingIntent? = null; var group: String? = null; val extras = android.os.Bundle()
  class Action(val name: String, val pi: PendingIntent, val auth: Boolean) { class Builder(i: android.graphics.drawable.Icon?, val n: String, val p: PendingIntent) { var a = false; fun setAuthenticationRequired(b: Boolean) = apply { a = b }; fun build() = Action(n, p, a) } }
  open class Style; class BigTextStyle : Style() { fun bigText(s: String?) = this; fun setBigContentTitle(s: String) = this }
  class Builder(c: Context, ch: String) { val n = Notification(); val extras get() = n.extras
    fun setSmallIcon(i: Int) = this; fun setCategory(s: String) = this; fun setShowWhen(b: Boolean) = this; fun setStyle(s: Style) = this; fun setAutoCancel(b: Boolean) = this; fun setGroupAlertBehavior(i: Int) = this
    fun setGroup(s: String) = apply { n.group = s }; fun setContentTitle(s: String) = apply { n.title = s }; fun setContentText(s: String?) = apply { n.text = s }; fun setContentIntent(p: PendingIntent) = apply { n.go = p }; fun setOnlyAlertOnce(b: Boolean) = apply { n.once = b }
    fun addAction(a: Action) = apply { n.acts += a }; fun setVisibility(v: Int) = apply { n.vis = v }; fun setPublicVersion(p: Notification) = apply { n.pub = p }; fun build() = n }
  companion object { const val CATEGORY_REMINDER = "reminder"; const val VISIBILITY_PUBLIC = 1; const val VISIBILITY_PRIVATE = 0; const val GROUP_ALERT_SUMMARY = 1 } }

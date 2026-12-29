package android.content
import android.app.*
interface SharedPreferences { fun getString(k: String, d: String?): String?; fun getBoolean(k: String, d: Boolean): Boolean; fun edit(): Editor
  interface Editor { fun putString(k: String, v: String?): Editor; fun putBoolean(k: String, v: Boolean): Editor; fun clear(): Editor; fun commit(): Boolean } }
class Prefs(val m: HashMap<String, Any?>) : SharedPreferences { override fun getString(k: String, d: String?) = m[k] as String? ?: d; override fun getBoolean(k: String, d: Boolean) = m[k] as Boolean? ?: d
  override fun edit() = object : SharedPreferences.Editor { override fun putString(k: String, v: String?) = apply { m[k] = v }; override fun putBoolean(k: String, v: Boolean) = apply { m[k] = v }; override fun clear() = apply { m.clear() }; override fun commit(): Boolean { World.commits++; return true } } }
class IntentFilter(a: String) { val l = mutableListOf(a); fun addAction(a: String) { l.add(a) } }
abstract class BroadcastReceiver { abstract fun onReceive(c: Context, i: Intent) }
class Intent(val c: Context?, val k: Class<*>?) { var action: String? = null; var data: android.net.Uri? = null; val ex = HashMap<String, String?>()
  fun setAction(a: String) = apply { action = a }; fun setData(u: android.net.Uri) = apply { data = u }; fun addFlags(f: Int) = this; fun putExtra(k: String, v: String?) = apply { ex[k] = v }; fun getStringExtra(k: String) = ex[k]
  companion object { const val ACTION_SCREEN_OFF = "off"; const val ACTION_SCREEN_ON = "on"; const val ACTION_USER_PRESENT = "present"; const val ACTION_LOCKED_BOOT_COMPLETED = "lboot"; const val ACTION_BOOT_COMPLETED = "boot"; const val ACTION_MY_PACKAGE_REPLACED = "repl"; const val ACTION_TIME_CHANGED = "time"; const val ACTION_TIMEZONE_CHANGED = "tz"
    const val FLAG_ACTIVITY_NEW_TASK = 1; const val FLAG_ACTIVITY_SINGLE_TOP = 2; const val FLAG_RECEIVER_FOREGROUND = 4 } }
/** the pretend phone; its content lives longer than the process */
object World { val ce = HashMap<String, HashMap<String, Any?>>(); val de = HashMap<String, HashMap<String, Any?>>(); var unlockedOnce = true; var locked = false; var secure = true; var screen = true; var exact = true; var enabled = true; var perm = true; var importance = 4
  val alarms = LinkedHashMap<String, Triple<Long, Boolean, PendingIntent>>(); var sets = 0; var commits = 0; val notes = LinkedHashMap<String, Notification>(); val log = mutableListOf<String>(); val started = mutableListOf<Intent>(); val dyn = mutableListOf<BroadcastReceiver>(); var channel: NotificationChannel? = null }
class Context(val dev: Boolean = false) { val applicationContext get() = this; val packageName = "x"
  fun createDeviceProtectedStorageContext() = Context(true)
  fun getSharedPreferences(n: String, m: Int): SharedPreferences { if (!dev && !World.unlockedOnce) throw IllegalStateException("SharedPreferences in credential encrypted storage are not available until after user is unlocked"); return Prefs((if (dev) World.de else World.ce).getOrPut(n) { HashMap() }) }
  fun checkSelfPermission(p: String) = if (World.perm) 0 else -1
  @Suppress("UNCHECKED_CAST") fun <T> getSystemService(k: Class<T>): T = k.getDeclaredConstructor().newInstance() as T
  fun startActivity(i: Intent) { World.started += i }
  fun registerReceiver(r: BroadcastReceiver, f: IntentFilter, x: Int = 0) { World.dyn += r }
  companion object { const val MODE_PRIVATE = 0; const val RECEIVER_NOT_EXPORTED = 4 } }

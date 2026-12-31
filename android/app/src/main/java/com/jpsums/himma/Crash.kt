package com.jpsums.himma

import android.app.ActivityManager
import android.app.ActivityManager.RunningAppProcessInfo
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * Notes why Himmapod closed by itself, so the family can send the reason to the developer.
 * Only technical facts are kept (error type, the code line it came from, the time). Nothing from the
 * family's plan, nothing said to Himma, and nothing is sent anywhere: it stays on the phone until copied.
 */
object Crash {
    @Volatile private var installed = false
    private fun file(c: Context) = File(c.filesDir, "last_crash.txt")

    fun install(c: Context) {
        if (installed) return
        installed = true
        val app = c.applicationContext
        val prev = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { t, e ->
            try {
                val lines = e.stackTrace.take(12).joinToString("\n") { "  at ${it.className}.${it.methodName}(${it.fileName}:${it.lineNumber})" }
                val cause = e.cause?.let { "\nCaused by ${it.javaClass.name}" } ?: ""
                file(app).writeText("${System.currentTimeMillis()}\n${t.name}: ${e.javaClass.name}: ${(e.message ?: "").take(200)}\n$lines$cause")
            } catch (_: Throwable) { }
            prev?.uncaughtException(t, e)
        }
    }

    /** A short technical note (kept: the last 6). */
    fun note(c: Context, text: String) {
        try {
            val p = MainActivity.prefs(c); val arr = JSONArray(p.getString("crash_notes", "[]"))
            arr.put(JSONObject().put("at", System.currentTimeMillis()).put("text", text.take(160)))
            while (arr.length() > 6) arr.remove(0)
            p.edit().putString("crash_notes", arr.toString()).apply()
        } catch (_: Throwable) { }
    }

    private fun reasonName(r: Int): String = when (r) {
        ApplicationExitInfo.REASON_CRASH -> "crash"
        ApplicationExitInfo.REASON_CRASH_NATIVE -> "native crash"
        ApplicationExitInfo.REASON_ANR -> "not responding"
        ApplicationExitInfo.REASON_LOW_MEMORY -> "low memory"
        ApplicationExitInfo.REASON_EXCESSIVE_RESOURCE_USAGE -> "too much battery or CPU"
        ApplicationExitInfo.REASON_INITIALIZATION_FAILURE -> "could not start"
        ApplicationExitInfo.REASON_SIGNALED -> "stopped by the system"
        ApplicationExitInfo.REASON_PERMISSION_CHANGE -> "permission changed"
        ApplicationExitInfo.REASON_USER_REQUESTED -> "closed by the user"
        ApplicationExitInfo.REASON_USER_STOPPED -> "force stopped"
        ApplicationExitInfo.REASON_EXIT_SELF -> "closed itself"
        ApplicationExitInfo.REASON_DEPENDENCY_DIED -> "a needed part stopped"
        ApplicationExitInfo.REASON_OTHER -> "other"
        else -> "code $r"
    }

    /** JSON for the page: Android's own record of the last exits (Android 11+), the last Java crash, and notes. */
    fun report(c: Context): String {
        val o = JSONObject()
        try {
            val v = c.packageManager.getPackageInfo(c.packageName, 0).versionName ?: ""
            o.put("app", v).put("android", Build.VERSION.RELEASE).put("device", "${Build.MANUFACTURER} ${Build.MODEL}")
        } catch (_: Throwable) { }
        val exits = JSONArray()
        if (Build.VERSION.SDK_INT >= 30) try {
            val am = c.getSystemService(ActivityManager::class.java)
            for (x in am.getHistoricalProcessExitReasons(c.packageName, 0, 5)) {
                exits.put(JSONObject().put("at", x.timestamp).put("reason", reasonName(x.reason)).put("code", x.reason)
                    .put("where", if (x.importance <= RunningAppProcessInfo.IMPORTANCE_FOREGROUND) "open" else if (x.importance <= RunningAppProcessInfo.IMPORTANCE_FOREGROUND_SERVICE) "wake" else "back").put("mb", x.rss / 1024)
                    .put("bad", x.reason in listOf(ApplicationExitInfo.REASON_CRASH, ApplicationExitInfo.REASON_CRASH_NATIVE, ApplicationExitInfo.REASON_ANR, ApplicationExitInfo.REASON_LOW_MEMORY, ApplicationExitInfo.REASON_EXCESSIVE_RESOURCE_USAGE, ApplicationExitInfo.REASON_INITIALIZATION_FAILURE))
                    .put("detail", (x.description ?: "").take(300)))
            }
        } catch (_: Throwable) { }
        o.put("exits", exits)
        try { val f = file(c); if (f.exists()) o.put("java", f.readText().take(3000)) } catch (_: Throwable) { }
        try { o.put("notes", JSONArray(MainActivity.prefs(c).getString("crash_notes", "[]"))) } catch (_: Throwable) { }
        return o.toString()
    }

    fun clear(c: Context) {
        try { file(c).delete() } catch (_: Throwable) { }
        try { MainActivity.prefs(c).edit().remove("crash_notes").putLong("crash_seen", System.currentTimeMillis()).apply() } catch (_: Throwable) { }
    }
}

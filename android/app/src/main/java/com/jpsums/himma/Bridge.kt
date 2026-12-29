package com.jpsums.himma

import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.PowerManager
import android.provider.Settings
import android.webkit.JavascriptInterface

/** What the Himma page can ask the phone to do (window.HimmaAndroid in JavaScript). */
class Bridge(private val a: MainActivity) {
    /** The page's sky and bottom edge. Accept only opaque CSS hex colours, including #fff and #000. */
    private fun barColor(value: String?): Int? {
        if (value == null || !value.matches(Regex("#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?"))) return null
        val hex = if (value.length == 4) "#" + value.drop(1).map { "$it$it" }.joinToString("") else value
        return Color.parseColor(hex)
    }

    @JavascriptInterface fun setSystemBars(top: String?, bottom: String?) {
        val sky = barColor(top) ?: return
        val base = barColor(bottom) ?: return
        a.runOnUiThread { a.setSystemBars(sky, base) }
    }

    @JavascriptInterface fun speak(text: String, lang: String, id: String) { a.runOnUiThread { a.voice.speak(text.take(20000), lang, id) } }
    @JavascriptInterface fun speakLocal(text: String, lang: String, id: String) {
        a.runOnUiThread { a.voice.speakLocal(text.take(500), lang, id) }
    }
    /** The page plays the natural voice itself: stop listening for "Hey Himma" meanwhile (endConversation starts it again). */
    @JavascriptInterface fun pauseWake() { a.runOnUiThread { WakeWordService.current?.pause() } }
    /** Hands-free talk, while she speaks: hear "stop" on the phone itself (needs "Hey Himma" switched on). */
    @JavascriptInterface fun bargeStart() { a.runOnUiThread { if (MainActivity.inForeground) WakeWordService.current?.bargeStart() } }
    @JavascriptInterface fun bargeStop() { a.runOnUiThread { WakeWordService.current?.bargeStop() } }
    @JavascriptInterface fun stopSpeaking() { a.runOnUiThread { a.voice.stopSpeaking() } }
    @JavascriptInterface fun listen(lang: String) { a.runOnUiThread { MainActivity.talking = true; a.voice.listen(lang) } }
    /** The page wants to go on listening (nobody spoke yet, or the phone stopped too early): without a new beep. */
    @JavascriptInterface fun listenMore(lang: String) { a.runOnUiThread { MainActivity.talking = true; a.voice.listenMore(lang) } }
    /** this app sends the words while the person talks (HimmaNative.onPartial) */
    @JavascriptInterface fun liveWords(): Boolean = true
    @JavascriptInterface fun online(): Boolean = a.voice.online()
    /** the phone's own ears for one language: is it there, and download it */
    @JavascriptInterface fun offlineCheck(lang: String) { a.runOnUiThread { a.voice.offlineCheck(lang) } }
    @JavascriptInterface fun offlineWords(lang: String) { a.runOnUiThread { a.voice.offlineGet(lang) } }
    @JavascriptInterface fun stopListening() { a.runOnUiThread { a.voice.stopListening() } }
    @JavascriptInterface fun beep() { a.runOnUiThread { a.voice.beep() } }
    /** The talk is over: listen for "Hey Himma" again and stop showing over the lock screen. */
    @JavascriptInterface fun endConversation() { a.runOnUiThread { a.conversationEnded() } }

    @JavascriptInterface fun wakeStatus(): String = WakeWordService.status(a)
    @JavascriptInterface fun wakeSet(on: Boolean) { a.runOnUiThread { a.setWake(on) } }
    @JavascriptInterface fun wakeDownload() { WakeWordService.download(a) }
    @JavascriptInterface fun wakeSens(v: String) { WakeWordService.setSens(a, v); WakeWordService.current?.restart() }

    @JavascriptInterface fun canOverlay(): Boolean = Settings.canDrawOverlays(a)
    @JavascriptInterface fun openOverlaySettings() {
        a.runOnUiThread { try { a.startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + a.packageName))) } catch (_: Exception) { } }
    }
    @JavascriptInterface fun batteryOk(): Boolean = a.getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(a.packageName)
    @JavascriptInterface fun openBatterySettings() {
        a.runOnUiThread {
            try { a.startActivity(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + a.packageName))) }
            catch (_: Exception) { try { a.startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)) } catch (_: Exception) { } }
        }
    }
    @JavascriptInterface fun micAllowed(): Boolean = a.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED
    @JavascriptInterface fun askMic() { a.runOnUiThread { a.askMic() } }
    /** Is the phone locked right now? While it is, the page shows only the voice talk (no plan, contacts or codes). */
    @JavascriptInterface fun isLocked(): Boolean = a.phoneLocked()
    /** Ask Android to unlock (PIN, fingerprint or face). The page is told when it worked. */
    @JavascriptInterface fun unlock() { a.runOnUiThread { a.askUnlock() } }
    /** Why Himmapod closed by itself last time (technical facts only, stays on the phone). */
    @JavascriptInterface fun crashReport(): String = Crash.report(a)
    @JavascriptInterface fun crashClear() { Crash.clear(a) }
    @JavascriptInterface fun crashSeen(): Long = MainActivity.prefs(a).getLong("crash_seen", 0L)
    /** Family Support report: Android's own print screen (choose "Save as PDF"). Only the report is printed (print layout). */
    @JavascriptInterface fun printPage(title: String) { a.runOnUiThread { a.printPage(title) } }
    /** SMS after a spoken yes: can this phone send ("ok", "ask" or "none"), ask for the permission, send one message. */
    @JavascriptInterface fun smsState(): String = a.sms.state()
    @JavascriptInterface fun askSms() { a.runOnUiThread { a.askSms() } }
    @JavascriptInterface fun sendSms(number: String, text: String, id: String) { a.runOnUiThread { a.sms.send(number, text, id) } }
    /** Real phone reminders (Reminders.kt): they come with the app closed. Off until the person switches them on. */
    @JavascriptInterface fun remState(): String = Reminders.state(a).also { Reminders.told = it }
    @JavascriptInterface fun remOn() { a.runOnUiThread { a.askReminders() } }
    @JavascriptInterface fun remOff() { Reminders.setOn(a, false); a.runOnUiThread { a.tellReminders() } }
    @JavascriptInterface fun remSettings() {
        a.runOnUiThread {
            try { a.startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, a.packageName)) }
            catch (_: Exception) { try { a.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + a.packageName))) } catch (_: Exception) { } }
        }
    }
    @JavascriptInterface fun remPlan(json: String) { Reminders.plan(a, json) }
    @JavascriptInterface fun remTake(): String = Reminders.take(a)
    @JavascriptInterface fun remTest(json: String) { Reminders.test(a, json) }
    /** Parking Finder: open the navigation app with the position. false = that app is not on this phone (the page then opens its website). */
    @JavascriptInterface fun navigate(app: String?, lat: Double, lon: Double, label: String?): Boolean = a.navigate(app ?: "", lat, lon, label ?: "")
    @JavascriptInterface fun version(): String = try { a.packageManager.getPackageInfo(a.packageName, 0).versionName ?: "" } catch (_: Exception) { "" }
}

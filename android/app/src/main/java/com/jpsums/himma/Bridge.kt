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
    @JavascriptInterface fun pauseWake() { a.runOnUiThread { WakeWordService.current?.pause(); a.voice.soundOn() } }
    /** Hands-free talk, while she speaks: hear "stop" on the phone itself (needs "Hey Himma" switched on). */
    @JavascriptInterface fun bargeStart() { a.runOnUiThread { if (MainActivity.inForeground) WakeWordService.current?.bargeStart() } }
    @JavascriptInterface fun bargeStop() { a.runOnUiThread { WakeWordService.current?.bargeStop() } }
    /** she speaks: tell the page when somebody talks over her (Voice.kt). Only loudness is measured. */
    @JavascriptInterface fun earsStart(careful: Int) { a.runOnUiThread { if (MainActivity.inForeground) a.voice.earsStart(careful) } }
    @JavascriptInterface fun earsStop() { a.runOnUiThread { a.voice.earsStop() } }
    /** a new part of her answer begins: learn again how loud she is */
    @JavascriptInterface fun earsPart() { a.voice.earsPart() }
    /** Himma's voice on this phone: a JSON list of up to 4 voices { name, on }, and the choice of the person (Settings, Voice) */
    @JavascriptInterface fun voices(lang: String?): String = a.voice.voiceList((lang ?: "en").take(12))
    @JavascriptInterface fun setVoice(lang: String?, name: String?) { val l = (lang ?: "en").take(12); val n = (name ?: "").take(200); a.runOnUiThread { a.voice.chooseVoice(l, n) } }
    /** "Slower please": 100 = normal speed */
    @JavascriptInterface fun speechRate(percent: Int) { a.runOnUiThread { a.voice.rate(percent) } }
    /** "Louder": the media volume goes up, and the phone shows its volume bar. Returns up, max or nothing (the phone did not allow it). */
    @JavascriptInterface fun volumeUp(): String = try {
        val am = a.getSystemService(android.media.AudioManager::class.java)
        val max = am.getStreamMaxVolume(android.media.AudioManager.STREAM_MUSIC)
        val now = am.getStreamVolume(android.media.AudioManager.STREAM_MUSIC)
        if (now >= max) "max" else {
            am.setStreamVolume(android.media.AudioManager.STREAM_MUSIC, minOf(max, now + maxOf(2, max / 6)), android.media.AudioManager.FLAG_SHOW_UI)
            "up"
        }
    } catch (_: Exception) { "" }
    /** is the app the one the person sees? She never listens again in the background. */
    @JavascriptInterface fun inFront(): Boolean = MainActivity.inForeground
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
    /** our public word list for the phone's ears (Android 13+). Never names of the family, contacts or medicines. */
    @JavascriptInterface fun knownWords(json: String?) { val j = (json ?: "").take(12000); a.runOnUiThread { a.voice.knownWords(j) } }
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
    /** this app lets the page "Sound alerts" use the microphone. Older apps do not have it */
    @JavascriptInterface fun soundAlerts(): Boolean = true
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
    /** Opens the real app of a service ("app"), or says that it is not on this phone ("none") or not possible ("bad"). Only the apps in Apps.KNOWN. */
    @JavascriptInterface fun openApp(id: String?, url: String?): String = if (a.canLeave()) Apps.open(a, id ?: "", url ?: "") else "bad"
    @JavascriptInterface fun hasApp(id: String?): Boolean = Apps.has(a, id ?: "")
    /** The page of that app in the Play Store */
    @JavascriptInterface fun getApp(id: String?): Boolean = a.canLeave() && Apps.get(a, id ?: "")
    /** "My calendar" (Calendar.kt): "ok" or "ask", the permission question, and the events of the next days ("" = not now) */
    @JavascriptInterface fun calState(): String = if (PhoneCalendar.allowed(a)) "ok" else "ask"
    @JavascriptInterface fun askCalendar() { a.runOnUiThread { a.askCalendar() } }
    @JavascriptInterface fun calRead(days: Int): String = if (a.phoneLocked()) "" else PhoneCalendar.read(a, days)
    /** Android's settings page of this app, to allow something that was refused before */
    @JavascriptInterface fun appSettings() {
        a.runOnUiThread { try { a.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + a.packageName))) } catch (_: Exception) { } }
    }
    /** Calls.kt: phone calls ("ok", "ask" or "none"), Android's question, and one call ("call", "dial", "none" or "bad") */
    @JavascriptInterface fun callState(): String = Calls.state(a)
    @JavascriptInterface fun askCall() { a.runOnUiThread { a.askCall() } }
    @JavascriptInterface fun call(number: String?, self: Boolean): String = Calls.call(a, number ?: "", self).also { if (it == "call" || it == "dial") a.runOnUiThread { a.callStarted() } }
    /** Android's contact list: the person picks one number. The page gets it in HimmaNative.onContact. */
    @JavascriptInterface fun pickContact() { a.runOnUiThread { a.pickContact() } }
    /** "Use my phone contacts" (Book.kt): "ok" or "ask", Android's question, and the few people that fit a name. The page gets them in HimmaNative.onBook. */
    @JavascriptInterface fun bookState(): String = if (PhoneBook.allowed(a)) "ok" else "ask"
    @JavascriptInterface fun askBook() { a.runOnUiThread { a.askBook() } }
    @JavascriptInterface fun bookFind(words: String?, whole: Boolean, id: String?) {
        PhoneBook.find(a, words ?: "", whole) { list -> a.js("HimmaNative.onBook&&HimmaNative.onBook(${org.json.JSONObject.quote((id ?: "").take(20))},$list)") }
    }
    /** The phone's own clock and calendar, filled in. days = "1,2,3" (0 = Sunday) or "". Times in milliseconds. */
    @JavascriptInterface fun setAlarm(hour: Int, minute: Int, days: String?, label: String?): String = Calls.alarm(a, hour, minute, days ?: "", label ?: "")
    @JavascriptInterface fun setTimer(seconds: Int, label: String?): String = Calls.timer(a, seconds, label ?: "")
    @JavascriptInterface fun calAdd(title: String?, begin: Double, end: Double, allDay: Boolean): String = Calls.event(a, title ?: "", begin.toLong(), end.toLong(), allDay)
    @JavascriptInterface fun version(): String = try { a.packageManager.getPackageInfo(a.packageName, 0).versionName ?: "" } catch (_: Exception) { "" }
}

/**
 * The apps that Himma may open. The page sends only the short name, never a package name.
 * Google Play itself could not be read when this list was made (30 December 2026), so each package was
 * checked in two app catalogues, with the name of its government developer:
 *   abudhabi.tamm.live  TAMM - Abu Dhabi Government, Department of Government Enablement (apptopia.com, appbrain.com)
 *   com.deg.mdubai      DubaiNow, Digital Dubai Authority (appbrain.com, appgoblin.info)
 * Not in the list, because a second source or the service itself could not be confirmed: Salik, RTA Dubai, nol Pay,
 * Darbi, Digital Sharjah, MOI UAE. Their websites open instead. A new app needs a line here and in <queries>.
 */
object Apps {
    private class Known(val pkg: String, val host: String)
    private val KNOWN = mapOf(
        "tamm" to Known("abudhabi.tamm.live", "tamm.abudhabi"),
        "dubainow" to Known("com.deg.mdubai", "dubainow.dubai.ae"),
    )

    fun has(a: MainActivity, id: String): Boolean = KNOWN[id]?.let { launch(a, it.pkg) } != null

    private fun launch(a: MainActivity, pkg: String): Intent? = try { a.packageManager.getLaunchIntentForPackage(pkg) } catch (_: Exception) { null }

    fun open(a: MainActivity, id: String, url: String): String {
        val app = KNOWN[id] ?: return "bad"
        val start = launch(a, app.pkg) ?: return "none"
        // a page of one service: the app gets the link first, if it takes its own links
        val u = try { Uri.parse(url) } catch (_: Exception) { null }
        val host = u?.host ?: ""
        if (u != null && u.scheme == "https" && (host == app.host || host.endsWith("." + app.host)) && (u.path ?: "").length > 1) {
            try { a.startActivity(Intent(Intent.ACTION_VIEW, u).setPackage(app.pkg).addCategory(Intent.CATEGORY_BROWSABLE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return "app" } catch (_: Exception) { }
        }
        return try { a.startActivity(start.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); "app" } catch (_: Exception) { "bad" }
    }

    fun get(a: MainActivity, id: String): Boolean {
        val pkg = KNOWN[id]?.pkg ?: return false
        for (link in listOf("market://details?id=$pkg", "https://play.google.com/store/apps/details?id=$pkg")) {
            try { a.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(link)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return true } catch (_: Exception) { }
        }
        return false
    }
}

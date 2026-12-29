package com.jpsums.himma

import android.app.DownloadManager
import android.app.KeyguardManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.MediaRecorder
import android.media.audiofx.AcousticEchoCanceler
import android.media.audiofx.NoiseSuppressor
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import org.json.JSONArray
import org.json.JSONObject
import org.vosk.Model
import org.vosk.Recognizer
import org.vosk.android.RecognitionListener
import org.vosk.android.SpeechService
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.zip.ZipInputStream
import kotlin.concurrent.thread

/** One extra call into the listening engine: is this word in its dictionary? (-1 = no) */
interface VoskExtra : com.sun.jna.Library { fun vosk_model_find_word(model: com.sun.jna.Pointer, word: String): Int }

/**
 * Always-on "Hey Himma" listener (same approach as Zenix). It runs Vosk fully on the phone and only
 * reacts to the wake phrase; nothing is recorded or sent anywhere. When heard, it frees the microphone
 * and opens Himmapod, even over the lock screen, so someone who can't see can use it by voice.
 */
class WakeWordService : Service() {

    companion object {
        const val CHANNEL = "himma_wake"
        const val ALERT_CHANNEL = "himma_wake_alert"
        const val ALERT_ID = 11
        private const val NOTIF_ID = 9
        const val ACTION_OFF = "com.jpsums.himma.WAKE_OFF"
        const val MODEL_URL = "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip"
        private const val PREF_DL = "vosk_download_id"
        private const val PREF_SENS = "wake_sens"
        @Volatile var current: WakeWordService? = null
        @Volatile var unpacking = false
        @Volatile var lastError = ""
        @Volatile var lastHeard = ""
        @Volatile var lastWake = ""
        @Volatile var lastWakeAt = 0L
        @Volatile var lastReject = ""

        fun sens(c: Context): String = MainActivity.prefs(c).getString(PREF_SENS, "normal") ?: "normal"
        fun setSens(c: Context, v: String) { if (v in listOf("low", "normal", "high")) MainActivity.prefs(c).edit().putString(PREF_SENS, v).apply() }

        fun modelDir(c: Context) = File(c.filesDir, "vosk-model")
        fun zipFile(c: Context) = File(c.getExternalFilesDir("models"), "vosk.zip")
        private const val READY_MARK = "himma.ok"
        private val NEEDED = listOf("am/final.mdl", "conf/mfcc.conf", "conf/model.conf", "graph/HCLr.fst", "graph/Gr.fst", "ivector/final.ie", "ivector/final.dubm")
        /** Ready only when the unpack really finished. A half-unpacked model (app closed while unpacking) can crash the app when loaded. */
        fun modelReady(c: Context): Boolean {
            val dir = modelDir(c)
            if (File(dir, READY_MARK).exists()) return true
            if (unpacking) return false
            // older installs have no mark: accept them only if every needed file is there
            if (NEEDED.all { File(dir, it).let { f -> f.isFile && f.length() > 0 } }) { try { File(dir, READY_MARK).writeText("ok") } catch (_: Exception) { }; return true }
            return false
        }
        /** A model that fails to load is thrown away and downloaded again. */
        fun discard(c: Context) { try { modelDir(c).deleteRecursively() } catch (_: Exception) { }; MainActivity.prefs(c).edit().remove(PREF_DL).apply() }

        /** For the settings screen in the page: download progress, running, what it last heard. */
        fun status(c: Context): String {
            var state = if (modelReady(c)) "ready" else if (unpacking) "unpacking" else "none"
            var pct = if (state == "ready") 100L else 0L
            val id = MainActivity.prefs(c).getLong(PREF_DL, -1L)
            if (state == "none" && id != -1L) {
                try {
                    c.getSystemService(DownloadManager::class.java).query(DownloadManager.Query().setFilterById(id))?.use { cur ->
                        if (cur.moveToFirst()) {
                            val st = cur.getInt(cur.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
                            val done = cur.getLong(cur.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
                            val total = cur.getLong(cur.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES)).coerceAtLeast(1)
                            pct = (done * 100 / total).coerceIn(0, 100)
                            state = when (st) {
                                DownloadManager.STATUS_SUCCESSFUL -> { unpack(c); "unpacking" }
                                DownloadManager.STATUS_FAILED -> "failed"
                                else -> "downloading"
                            }
                        }
                    }
                } catch (_: Exception) { }
            }
            return JSONObject()
                .put("state", state).put("percent", pct)
                .put("wanted", MainActivity.wakeWanted(c))
                .put("running", current != null).put("listening", current?.isListening() == true)
                .put("error", lastError).put("heard", lastHeard).put("sens", sens(c))
                .put("lastWake", lastWake).put("lastWakeAgo", if (lastWakeAt > 0) (System.currentTimeMillis() - lastWakeAt) / 1000 else -1)
                .put("lastReject", lastReject)
                .toString()
        }

        fun download(c: Context) {
            if (modelReady(c) || unpacking) return
            val id = MainActivity.prefs(c).getLong(PREF_DL, -1L)
            if (id != -1L) {   // already downloading: don't start a second one
                try {
                    c.getSystemService(DownloadManager::class.java).query(DownloadManager.Query().setFilterById(id))?.use { cur ->
                        if (cur.moveToFirst() && cur.getInt(cur.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)) != DownloadManager.STATUS_FAILED) return
                    }
                } catch (_: Exception) { }
            }
            zipFile(c).delete()
            val req = DownloadManager.Request(Uri.parse(MODEL_URL))
                .setTitle("Himma voice wake-up")
                .setDescription("Downloading the \"Hey Himma\" listener (about 40 MB)")
                .setDestinationInExternalFilesDir(c, "models", "vosk.zip")
            val newId = c.getSystemService(DownloadManager::class.java).enqueue(req)
            MainActivity.prefs(c).edit().putLong(PREF_DL, newId).apply()
        }

        /** Unzips the model into app storage (drops the top folder from the zip). */
        fun unpack(c: Context) {
            if (unpacking || modelReady(c)) return
            unpacking = true
            thread {
                try {
                    val out = File(c.filesDir, "vosk-model.tmp"); out.deleteRecursively(); out.mkdirs()
                    ZipInputStream(zipFile(c).inputStream().buffered()).use { zip ->
                        var e = zip.nextEntry
                        while (e != null) {
                            val rel = e.name.substringAfter('/', "")
                            if (rel.isNotEmpty()) {
                                val f = File(out, rel)
                                if (!f.canonicalPath.startsWith(out.canonicalPath)) throw SecurityException("bad zip entry")
                                if (e.isDirectory) f.mkdirs() else { f.parentFile?.mkdirs(); f.outputStream().use { zip.copyTo(it) } }
                            }
                            e = zip.nextEntry
                        }
                    }
                    File(out, READY_MARK).writeText("ok")
                    val dir = modelDir(c); dir.deleteRecursively()
                    if (!out.renameTo(dir)) throw java.io.IOException("could not move the model into place")
                    zipFile(c).delete()
                    MainActivity.prefs(c).edit().remove(PREF_DL).apply()
                    lastError = ""
                    // the listener is ready: start it if Himmapod is allowed to listen
                    Handler(Looper.getMainLooper()).post {
                        if (MainActivity.wakeWanted(c) && MainActivity.inForeground) try {
                            c.startForegroundService(Intent(c, WakeWordService::class.java))
                        } catch (_: Exception) { }
                    }
                } catch (ex: Exception) { lastError = "Unpack failed: ${ex.message}" }
                unpacking = false
            }
        }
    }

    private val main = Handler(Looper.getMainLooper())
    // Every touch of the listening engine (load, build, close) happens on this ONE thread, in order.
    // Before, a model could be closed while another thread was still building a listener from it,
    // which crashes the whole app (native code). Now that cannot overlap.
    private val engine: ExecutorService = Executors.newSingleThreadExecutor()
    @Volatile private var destroyed = false
    @Volatile private var starting = false
    @Volatile private var model: Model? = null
    private var speech: SpeechService? = null
    private var recog: Recognizer? = null
    @Volatile private var paused = false
    @Volatile private var quietUntil = 0L
    private var lastTrigger = 0L
    private var wakeLock: PowerManager.WakeLock? = null

    fun isListening() = speech != null && !paused

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        Crash.install(this)
        current = this
        val nm = getSystemService(NotificationManager::class.java)
        if (nm.getNotificationChannel(CHANNEL) == null)
            nm.createNotificationChannel(NotificationChannel(CHANNEL, "Hey Himma", NotificationManager.IMPORTANCE_MIN))
        if (nm.getNotificationChannel(ALERT_CHANNEL) == null) {
            // silent but high priority: lets Himmapod open over the lock screen when she hears her name
            val ch = NotificationChannel(ALERT_CHANNEL, "Hey Himma heard you", NotificationManager.IMPORTANCE_HIGH)
            ch.setSound(null, null); ch.enableVibration(false)
            ch.description = "Opens Himmapod when you say Hey Himma"
            nm.createNotificationChannel(ch)
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_OFF) {
            MainActivity.prefs(this).edit().putBoolean("wake_on", false).apply()
            stopSelf(); return START_NOT_STICKY
        }
        val open = PendingIntent.getActivity(this, 2, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val off = PendingIntent.getService(this, 3, Intent(this, WakeWordService::class.java).setAction(ACTION_OFF),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val n = Notification.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_notify)
            .setContentTitle("Say \"Hey Himma\"")
            .setContentText("Himma is ready when you need her")
            .setOngoing(true)
            .setContentIntent(open)
            .addAction(Notification.Action.Builder(null, "Turn off", off).build())
            .build()
        try {
            if (Build.VERSION.SDK_INT >= 30) startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE)
            else startForeground(NOTIF_ID, n)
        } catch (e: Exception) { lastError = "Couldn't start: ${e.message}"; Crash.note(this, "wake start refused: ${e.javaClass.simpleName}"); stopSelf(); return START_NOT_STICKY }
        if (wakeLock == null) {
            wakeLock = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "himma:wake").apply { setReferenceCounted(false); acquire() }
        }
        if (!MainActivity.talking) { paused = false; startListening() }
        return START_STICKY
    }

    // ---------- what she listens for ----------
    private val greetWords = listOf("hey", "hi", "okay", "hello")
    // "Himma" in the ways it can come out of the listener; only the ones it really knows are used
    private val nameWords = listOf("himma", "hima", "hema", "hemma", "himmah", "heema", "himmer", "hemmer")
    private val soundAlikes = listOf("him a", "hem a", "him ma", "hem ma", "hee ma", "him uh")

    private val voskExtra: VoskExtra? by lazy {
        try { com.sun.jna.Native.load("vosk", VoskExtra::class.java) } catch (_: Throwable) { null }
    }
    private fun knows(m: Model, word: String): Boolean? = try {
        voskExtra?.let { it.vosk_model_find_word(m.pointer, word) >= 0 }
    } catch (_: Throwable) { null }

    private var wakeNames: List<String> = emptyList()
    private fun grammarFor(m: Model): String {
        val canCheck = knows(m, "hey") != null
        val greets = if (canCheck) greetWords.filter { knows(m, it) == true }.ifEmpty { listOf("hey") } else greetWords
        val names = if (canCheck) (nameWords + soundAlikes).filter { p -> p.split(" ").all { knows(m, it) == true } }
                    else nameWords + soundAlikes
        wakeNames = names.ifEmpty { listOf("him a") }
        val arr = JSONArray()
        for (n in wakeNames) { arr.put(n); for (g in greets) arr.put("$g $n") }
        arr.put("[unk]")
        return arr.toString()
    }
    private val wakeRegex: Regex get() =
        Regex("^(?:(?:hey|hi|okay|hello) )?(?:" + wakeNames.joinToString("|") { Regex.escape(it) } + ")$")

    private fun startListening() {
        if (destroyed || speech != null || paused || starting) return
        if (!modelReady(this)) { lastError = "Not downloaded yet"; return }
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) { lastError = "Microphone not allowed"; return }
        starting = true
        try {
            engine.execute {
                try {
                    if (destroyed) { starting = false; return@execute }
                    val m = model ?: Model(modelDir(this).absolutePath).also { model = it }
                    val rec = Recognizer(m, 16000.0f, grammarFor(m))
                    try { rec.setWords(true) } catch (_: Throwable) { }   // gives a confidence score per word
                    main.post {
                        starting = false
                        if (destroyed || paused || speech != null) { closeLater(rec); return@post }
                        try {
                            val s = SpeechService(rec, 16000.0f)
                            s.startListening(listener)
                            speech = s; recog = rec
                            lastError = ""
                        } catch (e: Throwable) { lastError = "Mic busy: ${e.message}"; closeLater(rec); if (!destroyed) main.postDelayed({ startListening() }, 5000) }
                    }
                } catch (e: Throwable) {
                    starting = false; lastError = "Listener error: ${e.message}"
                    Crash.note(this, "wake listener failed: ${e.javaClass.simpleName}")
                    if (model == null) { discard(this); lastError = "The listener files were damaged. Turn Hey Himma off and on to download them again." }
                }
            }
        } catch (e: Throwable) { starting = false }   // the engine thread is already shut down
    }

    /** Closes a listener on the engine thread, after anything still using it. */
    private fun closeLater(r: Recognizer?) {
        if (r == null) return
        try { engine.execute { try { r.close() } catch (_: Throwable) { } } }
        catch (_: Throwable) { try { r.close() } catch (_: Throwable) { } }   // engine already shut down: nothing else uses it now
    }

    private val listener = object : RecognitionListener {
        override fun onPartialResult(hypothesis: String?) { check(hypothesis, "partial") }
        override fun onResult(hypothesis: String?) { check(hypothesis, "text") }
        override fun onFinalResult(hypothesis: String?) {}
        override fun onError(exception: Exception?) { lastError = exception?.message ?: "error"; stopEngine(); if (!destroyed) main.postDelayed({ startListening() }, 1500) }
        override fun onTimeout() {}
    }

    private var segStart = 0L
    private var prevEnd = 0L

    private fun check(hyp: String?, key: String) {
        val text = try { JSONObject(hyp ?: "{}").optString(key) } catch (_: Exception) { "" }
        val now = System.currentTimeMillis()
        val clean = text.replace("[unk]", " ").trim().replace(Regex("\\s+"), " ")
        if (clean.isNotEmpty()) lastHeard = clean
        if (key != "text") { if (text.isNotBlank() && segStart == 0L) segStart = now; return }
        val started = if (segStart > 0) segStart else now
        val quietBefore = started - prevEnd
        segStart = 0L
        if (text.trim().split(Regex("\\s+")).count { it.isNotEmpty() } >= 2) prevEnd = now
        if (!wakeRegex.matches(clean)) return
        if (now - lastTrigger < 3000 || now < quietUntil) return
        verdict(hyp, text, clean, quietBefore)?.let { why -> lastReject = "\"$clean\" ignored: $why"; return }
        lastWake = "\"$clean\""; lastWakeAt = now; lastTrigger = now
        triggered()
    }

    private fun lowConf(hyp: String?): Double? {
        val words = try { JSONObject(hyp ?: "{}").optJSONArray("result") } catch (_: Exception) { null } ?: return null
        if (words.length() == 0) return null
        var low = 1.0
        for (k in 0 until words.length()) low = minOf(low, words.optJSONObject(k)?.optDouble("conf", 1.0) ?: 1.0)
        return low
    }

    /** null = wake up; otherwise why not. Low = only "Hey Himma"; High = easier to wake. */
    private fun verdict(hyp: String?, text: String, clean: String, quietBefore: Long): String? {
        val sens = sens(this)
        val greeted = clean.contains(' ') && clean.substringBefore(' ') in greetWords
        val unk = Regex("\\[unk\\]").findAll(text).count()
        val media = try { getSystemService(AudioManager::class.java).isMusicActive } catch (_: Exception) { false }
        val need = when (sens) { "low" -> 0.85; "high" -> 0.6; else -> if (greeted) 0.68 else 0.85 } + (if (media) 0.05 else 0.0)
        val maxUnk = when (sens) { "low" -> 0; "high" -> 2; else -> if (greeted) 1 else 0 }
        val quietNeed = when (sens) { "low" -> 1200L; "high" -> 0L; else -> 700L }
        if (sens == "low" && !greeted) return "only \"Hey Himma\" wakes her on Low"
        if (unk > maxUnk) return "other words were said with it"
        if (quietNeed > 0 && quietBefore < quietNeed) return "it came in the middle of talking"
        val c = lowConf(hyp)
        if (c != null && c < minOf(need, 0.97)) return "not sure enough (${(c * 100).toInt()}%)"
        return null
    }

    private fun triggered() {
        pause()   // free the microphone for the conversation
        MainActivity.talking = true
        val pm = getSystemService(PowerManager::class.java)
        val km = getSystemService(KeyguardManager::class.java)
        val asleep = !pm.isInteractive
        val locked = km.isKeyguardLocked
        if (asleep) try {
            @Suppress("DEPRECATION")
            pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK or PowerManager.ACQUIRE_CAUSES_WAKEUP or PowerManager.ON_AFTER_RELEASE, "himma:screen").acquire(8000)
        } catch (_: Exception) { }
        val open = MainActivity.instance?.get()
        if (open != null && MainActivity.inForeground && !asleep && !locked) { open.onWake(); later(); return }
        val i = Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
            .putExtra("wake", true)
        try { startActivity(i) } catch (_: Exception) { }
        // Screen off, locked, or no "Display over other apps": Android may ignore the line above,
        // so also raise a silent full-screen alert, the way an incoming call opens its screen.
        if (asleep || locked || !Settings.canDrawOverlays(this)) try {
            val pi = PendingIntent.getActivity(this, 4, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val n = Notification.Builder(this, ALERT_CHANNEL)
                .setSmallIcon(R.drawable.ic_notify).setContentTitle("Himma heard you").setContentText("Tap to talk")
                .setCategory(Notification.CATEGORY_CALL)
                .setFullScreenIntent(pi, true).setContentIntent(pi)
                .setAutoCancel(true).setTimeoutAfter(20000).build()
            getSystemService(NotificationManager::class.java).notify(ALERT_ID, n)
        } catch (_: Exception) { }
        later()
    }

    /** If no talk started (Himmapod couldn't open, or nothing was said), listen for "Hey Himma" again. */
    private fun later() {
        main.postDelayed({
            val a = MainActivity.instance?.get()
            if (current === this && paused && (a == null || !a.voice.listening)) { MainActivity.talking = false; resume() }
        }, 45000)
    }

    /** Stops the microphone now (main thread). stop() waits for the listening thread to end; then the listener is closed safely. */
    private fun stopEngine() {
        val s = speech; speech = null
        val r = recog; recog = null
        try { s?.stop() } catch (_: Throwable) { }
        try { s?.shutdown() } catch (_: Throwable) { }
        closeLater(r)
    }

    // ---------- "stop" while Himma talks (same approach as Zenix) ----------
    // Only during a hands-free talk, only while she speaks, and only when "Hey Himma" is on. It uses the phone's call microphone,
    // which takes out the phone's own speaker sound. It knows a few words, keeps nothing and sends nothing.
    // It runs on the engine thread, so the model can never be closed while this uses it.
    @Volatile private var bargeGen = 0
    @Volatile private var bargeDone: CountDownLatch? = null
    private val bargeWords = mapOf("stop" to "stop", "stop it" to "stop", "stop talking" to "stop", "wait" to "wait", "wait a minute" to "wait", "cancel" to "cancel")

    /** Main thread. The wake listener is paused then, so the microphone is free. */
    fun bargeStart() {
        if (destroyed || !paused || model == null || bargeDone != null) return
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) return
        val my = ++bargeGen
        val done = CountDownLatch(1); bargeDone = done
        try { engine.execute { try { if (my == bargeGen && !destroyed) bargeLoop(my) } catch (_: Throwable) { } finally { done.countDown() } } }
        catch (_: Throwable) { done.countDown(); bargeDone = null }
    }

    /** Main thread. Ends it and waits a moment, until the microphone is free again. */
    fun bargeStop() {
        bargeGen++
        val d = bargeDone ?: return
        bargeDone = null
        try { d.await(400, TimeUnit.MILLISECONDS) } catch (_: Exception) { }
    }

    @android.annotation.SuppressLint("MissingPermission")
    private fun bargeMic(source: Int, size: Int): AudioRecord? = try {
        val r = AudioRecord(source, 16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, size)
        if (r.state == AudioRecord.STATE_INITIALIZED) r else { r.release(); null }
    } catch (_: Exception) { null }

    /** A command said just now: one of the last words heard. */
    private fun bargeCommand(raw: String): Pair<Int, String>? {
        val w = raw.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
        for (end in w.size downTo maxOf(1, w.size - 2)) for (n in 3 downTo 1) {
            if (end - n < 0) continue
            bargeWords[w.subList(end - n, end).joinToString(" ")]?.let { return Pair(end, it) }
        }
        return null
    }

    private fun bargeLoop(my: Int) {
        val m = model ?: return
        var mic: AudioRecord? = null
        var rec: Recognizer? = null
        var echo: AcousticEchoCanceler? = null
        var noise: NoiseSuppressor? = null
        try {
            rec = Recognizer(m, 16000.0f, JSONArray().apply { bargeWords.keys.forEach { put(it) }; put("[unk]") }.toString())
            try { rec.setWords(true) } catch (_: Throwable) { }
            val size = maxOf(AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), 6400)
            mic = bargeMic(MediaRecorder.AudioSource.VOICE_COMMUNICATION, size) ?: return
            try { if (AcousticEchoCanceler.isAvailable()) echo = AcousticEchoCanceler.create(mic.audioSessionId)?.also { it.enabled = true } } catch (_: Throwable) { }
            try { if (NoiseSuppressor.isAvailable()) noise = NoiseSuppressor.create(mic.audioSessionId)?.also { it.enabled = true } } catch (_: Throwable) { }
            mic.startRecording()
            val buf = ShortArray(800)   // a twentieth of a second
            var last = ""; var steady = 0
            while (my == bargeGen && !destroyed) {
                val n = mic.read(buf, 0, buf.size)
                if (n < 0) break
                if (n == 0) continue
                val whole = rec.acceptWaveForm(buf, n)
                val j = JSONObject(if (whole) rec.result else rec.partialResult)
                val hit = bargeCommand(j.optString(if (whole) "text" else "partial"))
                var word: String? = null
                if (hit == null) { last = ""; steady = 0 }
                else if (whole) {   // the whole phrase: only when the listener is sure of the word itself
                    val sure = j.optJSONArray("result")?.optJSONObject(hit.first - 1)?.optDouble("conf", 1.0) ?: 1.0
                    if (sure >= 0.8) word = hit.second
                    last = ""; steady = 0
                } else {            // before the end of the phrase: only "stop", held steady for about a third of a second
                    val key = "${hit.first}:${hit.second}"
                    if (key == last) steady++ else { last = key; steady = 1 }
                    if (hit.second == "stop" && steady >= 7) word = hit.second
                }
                if (word != null && my == bargeGen) {
                    val heard = word
                    main.post { if (my == bargeGen) MainActivity.instance?.get()?.js("HimmaNative.onBarge && HimmaNative.onBarge(${JSONObject.quote(heard)})") }
                    try { rec.reset() } catch (_: Throwable) { }
                    last = ""; steady = 0
                }
            }
        } finally {
            try { mic?.stop() } catch (_: Exception) { }
            try { echo?.release() } catch (_: Exception) { }
            try { noise?.release() } catch (_: Exception) { }
            try { mic?.release() } catch (_: Exception) { }
            try { rec?.close() } catch (_: Throwable) { }
        }
    }

    /** Free the microphone. Done at once when possible, so the talk or the voice never fights the listener for the mic. */
    fun pause() { paused = true; if (Looper.myLooper() == Looper.getMainLooper()) stopEngine() else main.post { stopEngine() } }
    fun resume() {
        main.post {
            if (!paused || MainActivity.talking) return@post
            bargeStop()
            paused = false; quietUntil = System.currentTimeMillis() + 4000
            main.postDelayed({ startListening() }, 400)
        }
    }
    /** Sensitivity changed: rebuild the listener with the new rules. */
    fun restart() { main.post { stopEngine(); if (!paused && !destroyed) main.postDelayed({ startListening() }, 300) } }

    override fun onDestroy() {
        destroyed = true; bargeGen++
        main.removeCallbacksAndMessages(null)
        stopEngine()
        // close the model on the engine thread, after any listener that is still being built or closed
        try { engine.execute { try { model?.close() } catch (_: Throwable) { }; model = null } } catch (_: Throwable) { }
        try { engine.shutdown() } catch (_: Throwable) { }
        try { wakeLock?.release() } catch (_: Exception) { }
        if (current === this) current = null
        super.onDestroy()
    }
}

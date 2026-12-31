package com.jpsums.himma

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.MediaRecorder
import android.media.ToneGenerator
import android.media.audiofx.AcousticEchoCanceler
import android.media.audiofx.NoiseSuppressor
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.speech.RecognitionListener
import android.speech.RecognitionSupport
import android.speech.RecognitionSupportCallback
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice as TtsVoice
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale
import kotlin.math.roundToInt
import kotlin.math.sqrt

/**
 * The phone's own voice (Android text-to-speech) and ears (Android speech recognition).
 * Everything here runs on the main thread; results go back to the page through MainActivity.js().
 */
class Voice(private val act: MainActivity) : TextToSpeech.OnInitListener {
    private var ready = false
    private var failed = false
    private var pending: Triple<String, String, String>? = null
    private var pendingLocal = false   // the waiting text is private: only a voice on this phone
    private var tts: TextToSpeech? = try { TextToSpeech(act, this) } catch (_: Exception) { null }
    private var rec: SpeechRecognizer? = null
    private var lastLevelAt = 0L
    private var recLocal = false      // rec is the phone's own recognizer, which needs no internet
    private var offline = false       // this sentence is written without internet
    private var talkLang = "en"
    private var kept = ""             // heard before the internet went away
    private var partial = ""
    var listening = false
        private set
    private val tone: ToneGenerator? = try { ToneGenerator(AudioManager.STREAM_MUSIC, 70) } catch (_: Exception) { null }

    override fun onInit(status: Int) {
        ready = status == TextToSpeech.SUCCESS
        failed = !ready
        tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String?) { cue(utteranceId, 0) }
            override fun onRangeStart(utteranceId: String?, start: Int, end: Int, frame: Int) {
                cue(utteranceId, start)
            }
            override fun onDone(utteranceId: String?) { finished(utteranceId) }
            @Deprecated("Deprecated in Java")
            override fun onError(utteranceId: String?) { failedSpeech(utteranceId) }
            override fun onError(utteranceId: String?, errorCode: Int) { failedSpeech(utteranceId) }
        })
        val wait = pending
        val local = pendingLocal
        pending = null; pendingLocal = false
        if (wait != null) { if (local) speakLocal(wait.first, wait.second, wait.third) else speak(wait.first, wait.second, wait.third) }
    }

    // Only the request id and numeric positions travel back to the page.
    // Android and JS both count offsets in UTF-16 units.
    private fun cue(uid: String?, start: Int) {
        if (uid.isNullOrEmpty() || start < 0) return
        val id = JSONObject.quote(uid.substringBefore(':'))
        val offset = uid.substringAfter(':').substringBefore(':').toIntOrNull() ?: return
        val index = offset + start
        if (index == 0) act.js("HimmaNative.onSpeakStart && HimmaNative.onSpeakStart($id)")
        else act.js("HimmaNative.onSpeakRange && HimmaNative.onSpeakRange($id, $index)")
    }

    private fun failedSpeech(uid: String?) {
        if (uid.isNullOrEmpty()) return
        val id = JSONObject.quote(uid.substringBefore(':'))
        if (uid.startsWith("step")) act.js("HimmaNative.noLocalStep($id)")
        else act.js("HimmaNative.onSpeakError($id)")
    }

    private fun finished(uid: String?) {
        if (uid == null || !uid.endsWith(":last")) return
        act.js("HimmaNative.onSpeakDone(${JSONObject.quote(uid.substringBefore(':'))})")
    }

    /* ---------- one voice of the phone ----------
       For each language ONE voice, the same one every time: another voice would scare people. It is chosen once (a voice that is on the
       phone itself, a woman's voice before one we know nothing about, a man's voice last) and its name is remembered on this phone only.
       It changes only when the person picks another one in Settings, or when it is gone from the phone. */
    private val usKnown = mapOf("tpc" to 0, "sfg" to 0, "iob" to 0, "iog" to 0, "tpf" to 0, "iom" to 2, "iol" to 2, "tpd" to 2)   // Google, en-US
    private fun group(lang: String) = when (val l = lang.lowercase(Locale.ROOT).substringBefore('-').substringBefore('_')) { "tl" -> "fil"; "eng" -> "en"; "ara" -> "ar"; else -> l }

    /** 0 = known to be a woman's voice, 1 = not known, 2 = a man's */
    private fun kind(v: TtsVoice): Int {
        val s = (v.name + " " + v.features.orEmpty().joinToString(" ")).lowercase(Locale.ROOT)
        if (Regex("female|smtf|(^|[-_#])f\\d\\d").containsMatchIn(s)) return 0
        if (Regex("(?<!fe)male|smtm|(^|[-_#])m\\d\\d").containsMatchIn(s)) return 2
        val code = Regex("^en-us-x-([a-z]{3})").find(v.name.lowercase(Locale.ROOT))?.groupValues?.get(1)
        return usKnown[code] ?: 1
    }

    /** The voices of one language that are ready on this phone, the best first, always in the same order. */
    private fun voicesFor(engine: TextToSpeech, lang: String): List<TtsVoice> {
        val l = group(lang)
        val usual = try { engine.defaultVoice?.name } catch (_: Exception) { null }
        val all = try { engine.voices } catch (_: Exception) { null }
        return all.orEmpty().filter { it != null && group(it.locale.language) == l && !it.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED) }
            .sortedWith(compareBy<TtsVoice>(
                { when (kind(it)) { 0 -> 0; 1 -> 5; else -> 100 } + if (it.isNetworkConnectionRequired) 10 else 0 },
                { if (l != "en" || it.locale.country == "US" || it.locale.country == "USA") 0 else 1 },
                { if (it.name == usual) 0 else 1 },
                { it.name }))
    }

    private fun prefs() = act.getSharedPreferences("himma_voice", android.content.Context.MODE_PRIVATE)
    private fun mine(engine: TextToSpeech, lang: String): TtsVoice? {
        val key = "v_" + group(lang)
        val list = voicesFor(engine, lang)
        val saved = prefs().getString(key, null)
        // a voice on the internet was all there was, and now the phone has its own: that one can also read private words
        val v = list.firstOrNull { it.name == saved }?.takeUnless { it.isNetworkConnectionRequired && list.any { x -> !x.isNetworkConnectionRequired } } ?: list.firstOrNull() ?: return null
        if (v.name != saved) prefs().edit().putString(key, v.name).apply()
        return v
    }

    /** For Settings: up to 4 voices to hear. Only those on the phone itself, when there are any: they also read private words. */
    fun voiceList(lang: String): String {
        val out = JSONArray()
        val engine = tts
        if (!ready || engine == null) return out.toString()
        try {
            val now = mine(engine, lang)
            val all = voicesFor(engine, lang)
            val own = all.filter { !it.isNetworkConnectionRequired }.ifEmpty { all }
            var four = own.take(4)
            if (now != null && four.none { it.name == now.name }) four = own.take(3) + now
            four.forEach { out.put(JSONObject().put("name", it.name).put("on", it.name == now?.name)) }
        } catch (_: Exception) { }
        return out.toString()
    }

    fun chooseVoice(lang: String, name: String) {
        val engine = tts ?: return
        if (!ready) return
        if (voicesFor(engine, lang).any { it.name == name }) prefs().edit().putString("v_" + group(lang), name).apply()
    }

    /** Speaks the text in English or Arabic. Long text is split so nothing is cut off. */
    fun speak(text: String, lang: String, id: String) {
        val t = tts
        hush(false)   // the sound was off for a moment while the microphone opened again: never over her first word
        if (failed || t == null) { failedSpeech(id); return }
        act.js("HimmaNative.onSpeakQueued && HimmaNative.onSpeakQueued(${JSONObject.quote(id)})")
        if (!ready) { pending = Triple(text, lang, id); pendingLocal = false; return }
        try { speakReady(t, text, lang, id) } catch (_: Exception) { failedSpeech(id) }
    }

    private fun speakReady(t: TextToSpeech, text: String, lang: String, id: String) {
        WakeWordService.current?.pause()   // so Himma does not hear herself say her name
        // English and Arabic, plus the carers' languages: Urdu, Hindi, Tagalog, Malayalam
        val locale = when (lang) {
            "ar" -> Locale("ar")
            "ur" -> Locale("ur", "PK")
            "hi" -> Locale("hi", "IN")
            "tl" -> Locale("fil", "PH")
            "ml" -> Locale("ml", "IN")
            else -> Locale.US
        }
        val res = t.setLanguage(locale)
        if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
            // no voice for that language on this phone: tell the page, so it can say so (Arabic has its own message)
            if (lang == "en" || t.setLanguage(if (lang == "ar") Locale.getDefault() else Locale.US) < 0) {
                failedSpeech(id)
                return
            }
            if (lang == "ar") act.js("HimmaNative.onNoArabicVoice()")
            else act.js("HimmaNative.onNoVoice(${JSONObject.quote(lang)})")
            mine(t, if (lang == "ar") Locale.getDefault().language else "en")?.let { t.voice = it }
        } else mine(t, lang)?.let { t.voice = it }   // always the same voice, never the engine's own choice
        val max = (TextToSpeech.getMaxSpeechInputLength() - 100).coerceAtLeast(500)
        val parts = chunk(text.ifBlank { " " }, max)
        var offset = 0
        parts.forEachIndexed { i, p ->
            val uid = "$id:$offset" + if (i == parts.lastIndex) ":last" else ""
            val result = t.speak(p, if (i == 0) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD, Bundle(), uid)
            if (result == TextToSpeech.ERROR) { failedSpeech(uid); return }
            offset += p.length
        }
    }

    /** Private text (medicine, reminders, the emergency card, child routines). Do not fall back to the default engine voice. */
    fun speakLocal(text: String, lang: String, id: String) {
        val engine = tts
        hush(false)
        if (!ready && !failed && engine != null) { pending = Triple(text, lang, id); pendingLocal = true; return }   // the engine is still starting
        val spoken = try {
            if (!ready || engine == null || text.isBlank()) false else {
                val local = mine(engine, lang)?.takeIf { !it.isNetworkConnectionRequired }   // the one voice of the phone
                if (local == null || engine.setVoice(local) != TextToSpeech.SUCCESS ||
                    engine.voice?.name != local.name || engine.voice?.isNetworkConnectionRequired != false) false
                else {
                    if (listening) stopListening()
                    WakeWordService.current?.pause()
                    engine.speak(text, TextToSpeech.QUEUE_FLUSH, Bundle(), "$id:0:last") == TextToSpeech.SUCCESS
                }
            }
        } catch (_: Exception) { false }
        if (!spoken) act.js("HimmaNative.noLocalStep(${JSONObject.quote(id)})")
    }

    private fun chunk(s: String, max: Int): List<String> {
        if (s.length <= max) return listOf(s)
        val out = mutableListOf<String>()
        var rest = s
        while (rest.length > max) {
            var cut = rest.lastIndexOfAny(charArrayOf('.', '!', '?', '\n', '،', '؟'), max)
            if (cut < max / 2) cut = rest.lastIndexOf(' ', max)
            if (cut <= 0) cut = max
            out.add(rest.substring(0, cut + 1)); rest = rest.substring(cut + 1)
        }
        if (rest.isNotBlank()) out.add(rest)
        return out
    }

    fun stopSpeaking() { pending = null; pendingLocal = false; try { tts?.stop() } catch (_: Exception) { } }

    /** How fast the phone's voice speaks: 100 = normal, 80 = slower. */
    fun rate(percent: Int) { try { tts?.setSpeechRate(percent.coerceIn(50, 150) / 100f) } catch (_: Exception) { } }

    /** The page plays a voice itself: the sound must be on. */
    fun soundOn() { hush(false) }

    /** A short beep so someone who can't see knows Himma is listening now. */
    fun beep() { try { tone?.startTone(ToneGenerator.TONE_PROP_BEEP, 140) } catch (_: Exception) { } }

    /* ---------- talking over her ----------
       While she speaks, the microphone only measures how loud it is, with the echo canceller of the phone. A voice that is clearly
       louder than what is left of her own voice, for about a third of a second, is told to the page (HimmaNative.onVoice).
       Her own voice must never count: how loud she is, is learned again at every new part of her answer (earsPart), and a pause
       between two sentences does not make the measure sink. The page decides what a sound means: without a word after it, she goes on.
       Nothing is recorded, kept or sent. careful = how often it was wrong before. */
    @Volatile private var earsGen = 0
    @Volatile private var earsLearn = 0L      // until this moment: only learn how loud she is
    private var earsThread: Thread? = null

    /** A new part of her answer begins: for a moment only learn, never report. */
    fun earsPart() { earsLearn = SystemClock.elapsedRealtime() + 700L }

    fun earsStart(careful: Int) {
        if (listening) return
        val old = earsThread
        if (old?.isAlive == true) { earsGen++; try { old.join(300) } catch (_: Exception) { }; if (old.isAlive) return }   // the one before is just closing its microphone
        if (act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return
        WakeWordService.current?.let { it.bargeStop(); it.pause() }
        val my = ++earsGen
        earsLearn = 0L
        earsThread = Thread { try { earsLoop(my, careful.coerceIn(0, 3)) } catch (_: Throwable) { } }.also { it.isDaemon = true; it.start() }
    }

    /** Waits a moment until the microphone is free for the speech recognizer. */
    fun earsStop() {
        earsGen++
        val t = earsThread ?: return
        earsThread = null
        try { t.join(300) } catch (_: Exception) { }
    }

    @android.annotation.SuppressLint("MissingPermission")
    private fun earsLoop(my: Int, careful: Int) {
        val size = maxOf(AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), 3200)
        val mic = AudioRecord(MediaRecorder.AudioSource.VOICE_COMMUNICATION, 16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, size)
        var echo: AcousticEchoCanceler? = null
        var noise: NoiseSuppressor? = null
        try {
            if (mic.state != AudioRecord.STATE_INITIALIZED || !AcousticEchoCanceler.isAvailable()) return   // without it she would hear herself
            echo = AcousticEchoCanceler.create(mic.audioSessionId)?.also { it.enabled = true } ?: return
            try { if (NoiseSuppressor.isAvailable()) noise = NoiseSuppressor.create(mic.audioSessionId)?.also { it.enabled = true } } catch (_: Throwable) { }
            mic.startRecording()
            val buf = ShortArray(320)                 // a fiftieth of a second
            val floor = 700.0 * (1 + careful * 0.8)
            val times = 3.2 * (1 + careful * 0.5)
            var usual = 0.0                           // how loud her own voice is at its loudest (what the phone leaves of it)
            var top = 0.0                             // the loudest it was while learning
            var frames = 0
            var hits = 0
            while (my == earsGen) {
                val n = mic.read(buf, 0, buf.size)
                if (n < 0) break
                if (n == 0) continue
                var sum = 0.0
                for (i in 0 until n) sum += buf[i].toDouble() * buf[i]
                val loud = sqrt(sum / n)
                frames++
                // the first half second, and the first moment of every new part of her answer: only learn
                if (frames <= 25 || SystemClock.elapsedRealtime() < earsLearn) {
                    usual = maxOf(usual * 0.98, loud); top = maxOf(top, usual); hits = 0
                    continue
                }
                if (loud > maxOf(floor, usual * times)) hits += 1
                else {
                    hits = maxOf(0, hits - 2)
                    // louder than before: follow at once. Quieter, or a pause between two sentences: forget very slowly, and never below half.
                    usual = if (loud > usual) usual + (loud - usual) * 0.25 else maxOf(top * 0.5, usual + (loud - usual) * 0.002)
                    top = maxOf(top, usual)
                }
                if (hits >= 15) {
                    if (my == earsGen) act.runOnUiThread { if (my == earsGen) act.js("HimmaNative.onVoice && HimmaNative.onVoice()") }
                    return
                }
            }
        } finally {
            try { mic.stop() } catch (_: Exception) { }
            try { echo?.release() } catch (_: Exception) { }
            try { noise?.release() } catch (_: Exception) { }
            try { mic.release() } catch (_: Exception) { }
        }
    }

    fun listen(lang: String) {
        earsStop()
        kept = ""; partial = ""; talkLang = lang
        try { startListening(lang, !online()) } catch (_: Exception) {
            listening = false
            act.js("HimmaNative.onListenEnd('error')")
        }
    }

    /** Listening goes on. Many phones beep at every start: keep the sound off for that short moment. */
    fun listenMore(lang: String) {
        if (!MainActivity.inForeground) { act.js("HimmaNative.onListenEnd('closed')"); return }
        hush(true)
        listen(lang)
        if (!listening) hush(false)
    }

    private val main = Handler(Looper.getMainLooper())
    private val loud = Runnable { hush(false) }
    private var hushed = false
    private fun hush(on: Boolean) {
        main.removeCallbacks(loud)
        if (on == hushed) { if (on) main.postDelayed(loud, 700); return }
        try {
            val am = act.getSystemService(AudioManager::class.java)
            if (on && am.isStreamMute(AudioManager.STREAM_MUSIC)) return    // the person muted it: leave it so
            am.adjustStreamVolume(AudioManager.STREAM_MUSIC, if (on) AudioManager.ADJUST_MUTE else AudioManager.ADJUST_UNMUTE, 0)
            hushed = on
        } catch (_: Exception) { hushed = false }
        if (on) main.postDelayed(loud, 700)     // always comes back, also when the phone says nothing
    }

    fun online(): Boolean = try {
        val cm = act.getSystemService(ConnectivityManager::class.java)
        val c = cm.getNetworkCapabilities(cm.activeNetwork)
        c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
    } catch (_: Exception) { true }

    /** "My English" (hear.js): the page may ask for en-PH, en-IN or en-GB. Everything else that is not one of the other languages is en-US. */
    private fun tag(lang: String) = when (lang) { "ar" -> "ar-AE"; "ur" -> "ur-PK"; "hi" -> "hi-IN"; "tl" -> "fil-PH"; "ml" -> "ml-IN"; "en-PH", "en-IN", "en-GB" -> lang; else -> "en-US" }

    /** Our own public words (Himma, Sakina, Salik, names of pages and official places), so the phone hears them better: Android 13 and newer.
        Only in memory. The page never puts a family name, a contact, a medicine or a saved place in this list: a recognizer may be on the internet. */
    private var bias = ArrayList<String>()
    fun knownWords(json: String) {
        val out = ArrayList<String>()
        try {
            val a = JSONArray(json)
            for (i in 0 until a.length()) {
                val w = a.optString(i).trim()
                if (w.isNotEmpty() && w.length <= 40 && !out.contains(w)) out.add(w)
                if (out.size >= 150) break
            }
        } catch (_: Exception) { }
        bias = out
    }
    private fun localEars() = Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(act)
    private fun join(a: String, b: String) = listOf(a, b).filter { it.isNotEmpty() }.joinToString(" ")
    private fun words(lang: String) = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, tag(lang))

    /** Tells the page: ready, getting, get (can be downloaded) or none. */
    fun offlineCheck(lang: String) {
        fun say(s: String) = act.js("HimmaNative.onOfflineWords && HimmaNative.onOfflineWords('$s')")
        if (Build.VERSION.SDK_INT < 33 || !localEars()) { say("none"); return }
        try {
            val r = SpeechRecognizer.createOnDeviceSpeechRecognizer(act)
            val base = tag(lang).substringBefore('-')
            fun List<String>.has() = any { it.replace('_', '-').substringBefore('-') == base }
            r.checkRecognitionSupport(words(lang), act.mainExecutor, object : RecognitionSupportCallback {
                override fun onSupportResult(s: RecognitionSupport) {
                    say(if (s.installedOnDeviceLanguages.has()) "ready" else if (s.pendingOnDeviceLanguages.has()) "getting" else if (s.supportedOnDeviceLanguages.has()) "get" else "none")
                    try { r.destroy() } catch (_: Exception) { }
                }
                override fun onError(error: Int) { say("none"); try { r.destroy() } catch (_: Exception) { } }
            })
        } catch (_: Exception) { say("none") }
    }

    fun offlineGet(lang: String) {
        if (Build.VERSION.SDK_INT < 33 || !localEars()) return
        try { SpeechRecognizer.createOnDeviceSpeechRecognizer(act).triggerModelDownload(words(lang)) } catch (_: Exception) { }
    }

    private fun startListening(lang: String, noNet: Boolean) {
        if (act.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            act.askMic()
            act.js("HimmaNative.onListenEnd('denied')"); return
        }
        if (!SpeechRecognizer.isRecognitionAvailable(act)) { act.js("HimmaNative.onListenEnd('unavailable')"); return }
        WakeWordService.current?.let { it.bargeStop(); it.pause() }   // free the microphone
        stopSpeaking()
        offline = noNet
        val local = noNet && localEars()
        if (rec != null && recLocal != local) { try { rec?.destroy() } catch (_: Exception) { }; rec = null }
        val r = rec ?: (if (local && Build.VERSION.SDK_INT >= 31) SpeechRecognizer.createOnDeviceSpeechRecognizer(act) else SpeechRecognizer.createSpeechRecognizer(act))
            .also { it.setRecognitionListener(listener); rec = it; recLocal = local }
        val i = words(lang)
            .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, noNet)
            .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)   // up to 5 guesses: the page chooses (Heard.pick in hear.js)
            // The page decides when the person has finished (Wait in app.js). The phone should only not be quicker than that.
            .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 15000L)
            .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 9000L)
            .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 9000L)
        if (Build.VERSION.SDK_INT >= 33 && bias.isNotEmpty()) i.putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS, bias)
        listening = true
        r.startListening(i)
        if (noNet) act.js("HimmaNative.onOffline && HimmaNative.onOffline()")
    }

    fun stopListening() { listening = false; hush(false); try { rec?.cancel() } catch (_: Exception) { } }

    private val listener = object : RecognitionListener {
        override fun onReadyForSpeech(params: Bundle?) { if (listening) act.js("HimmaNative.onListening()") }
        override fun onBeginningOfSpeech() {}
        override fun onRmsChanged(rmsdB: Float) {
            // Use only the level already supplied by the recognizer. No audio buffers.
            if (!listening || !rmsdB.isFinite()) return
            val now = SystemClock.elapsedRealtime()
            if (now - lastLevelAt < 100L) return
            lastLevelAt = now
            val level = rmsdB.roundToInt().coerceIn(0, 10)
            act.js("HimmaNative.onMicLevel && HimmaNative.onMicLevel($level)")
        }
        override fun onBufferReceived(buffer: ByteArray?) {}
        override fun onEndOfSpeech() {}
        override fun onPartialResults(partialResults: Bundle?) {
            // The words heard so far, shown on the page while the person talks. Not saved.
            if (!listening) return
            val text = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty().trim()
            if (text.isEmpty()) return
            partial = text
            act.js("HimmaNative.onPartial && HimmaNative.onPartial(${JSONObject.quote(join(kept, text))})")
        }
        override fun onEvent(eventType: Int, params: Bundle?) {}
        override fun onResults(results: Bundle?) {
            if (!listening) return
            listening = false
            val all = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION).orEmpty().map { it.trim() }
            val text = join(kept, all.firstOrNull().orEmpty())
            if (text.isEmpty()) { act.js("HimmaNative.onListenEnd('nomatch')"); return }
            // the other guesses, each with the words kept from before in front. The page decides; nothing is stored here.
            val others = JSONArray()
            all.drop(1).filter { it.isNotEmpty() }.map { join(kept, it) }.distinct().filter { it != text }.take(4).forEach { others.put(it) }
            act.js("HimmaNative.onHeard(${JSONObject.quote(text)}, ${JSONObject.quote(others.toString())})")
        }
        override fun onError(error: Int) {
            if (!listening) return
            // The internet went away in the middle: keep what was heard, and let the phone itself write the rest.
            val net = error == SpeechRecognizer.ERROR_NETWORK || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT || error == SpeechRecognizer.ERROR_SERVER || error == 11
            if (!offline && (net || !online()) && localEars()) {
                kept = join(kept, partial); partial = ""
                try { rec?.destroy() } catch (_: Exception) { }
                rec = null
                try { startListening(talkLang, true); return } catch (_: Exception) { }
            }
            listening = false
            if (offline && kept.isNotEmpty() && (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT)) {
                act.js("HimmaNative.onHeard(${JSONObject.quote(kept)})"); return
            }
            val why = if (offline && error != SpeechRecognizer.ERROR_NO_MATCH && error != SpeechRecognizer.ERROR_SPEECH_TIMEOUT) "network" else when (error) {
                SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "nomatch"
                SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "denied"
                SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "busy"
                SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "network"
                12, 13 -> "language"   // ERROR_LANGUAGE_NOT_SUPPORTED / ERROR_LANGUAGE_UNAVAILABLE (Android 12+)
                else -> "error"
            }
            if (error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || error == SpeechRecognizer.ERROR_CLIENT) {
                try { rec?.destroy() } catch (_: Exception) { }
                rec = null
            }
            act.js("HimmaNative.onListenEnd(${JSONObject.quote(why)})")
        }
    }

    fun destroy() {
        earsStop()
        hush(false)
        try { tts?.shutdown() } catch (_: Exception) { }
        try { rec?.destroy() } catch (_: Exception) { }
        try { tone?.release() } catch (_: Exception) { }
        tts = null; rec = null
    }
}

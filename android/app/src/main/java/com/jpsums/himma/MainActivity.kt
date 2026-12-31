package com.jpsums.himma

import android.Manifest
import android.app.Activity
import org.json.JSONObject
import android.app.KeyguardManager
import android.app.NotificationManager
import android.content.ClipData
import android.content.ComponentCallbacks2
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.GeolocationPermissions
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.FileProvider
import androidx.core.view.WindowCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File
import java.lang.ref.WeakReference

/**
 * The Himmapod app: the same Himmapod page, shown in a WebView, with the phone's own voice and ears,
 * and "Hey Himma" listening in the background (WakeWordService).
 */
class MainActivity : Activity() {

    companion object {
        const val HOST = "appassets.androidplatform.net"
        const val START = "https://$HOST/assets/index.html"
        private const val REQ_FILE = 77
        private const val REQ_PERMS = 78
        private const val REQ_GEO = 79
        private const val REQ_SMS = 80
        private const val REQ_REM = 81
        private const val REQ_CAL = 82
        private const val REQ_CALL = 83
        private const val REQ_CONTACT = 84
        private const val REQ_BOOK = 85
        private const val REQ_CAM = 86
        private const val REQ_SHOT = 87
        @Volatile var inForeground = false
        @Volatile var talking = false
        var instance: WeakReference<MainActivity>? = null
        fun prefs(c: Context) = c.getSharedPreferences("himma", Context.MODE_PRIVATE)
        fun wakeWanted(c: Context) = prefs(c).getBoolean("wake_on", false)
    }

    lateinit var web: WebView
    lateinit var voice: Voice
    lateinit var sms: Sms
    @Volatile private var gone = false
    private var fileCb: ValueCallback<Array<Uri>>? = null
    private var photo: File? = null     // a photo being taken now: one private file, replaced each time
    private var geoCb: GeolocationPermissions.Callback? = null
    private var geoOrigin: String? = null
    private var permsAsking = false     // a permission dialog is open: a second request now would be cancelled by Android
    private var geoWaiting = false
    private var geoRetry = 0
    private var pendingShare: String? = null
    private var pendingOpen: String? = null   // a tapped reminder, until the page is there and the phone is unlocked
    private var remWaiting = false
    private var remRetry = 0
    private var calWaiting = false
    private var calRetry = 0
    private var bookWaiting = false
    private var bookRetry = 0
    private var camAsk: PermissionRequest? = null   // "Sign language" waits for the answer about the camera
    private var camWaiting = false
    private var camRetry = 0
    private var shotPick: Intent? = null    // "Take a photo" waits for the answer about the camera; this is the file list if the answer is no
    @Volatile private var pageReady = false
    private var lostAt = 0L
    @Volatile private var pageGone = false   // Android ended the page's own process
    private var pendingWake = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Crash.install(this)
        instance = WeakReference(this)
        voice = Voice(this)
        sms = Sms(this)
        // At default priority Android hides an open keyboard before asking the page to go back.
        if (Build.VERSION.SDK_INT >= 33) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT
            ) { handleBack() }
        }
        openPage()
        if (savedInstanceState != null) intent?.removeExtra(Reminders.OPEN)   // opened again by Android: that tap was long ago
        handleIntent(intent)
        askFirstPermissions()
    }

    /** The page itself. Also called again when Android closed the page to get memory back. */
    private fun openPage() {
        pageGone = false
        web = WebView(this)
        web.setBackgroundColor(getColor(R.color.bg))
        setContentView(web)
        setSystemBars(getColor(R.color.sky), getColor(R.color.surface))

        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = false
            textZoom = 100
        }
        web.addJavascriptInterface(Bridge(this), "HimmaAndroid")
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val u = request.url
                if (u.host == HOST) return false
                openOutside(u)
                return true
            }

            /** The page runs in its own process. Without this, the whole app is closed when Android ends that process. */
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                if (view === web && !pageGone) lostPage(detail.didCrash())
                return true
            }

            override fun onPageFinished(view: WebView, url: String) {
                pageReady = true
                if (pendingWake) { pendingWake = false; js("HimmaNative.onWake(${phoneLocked()})") }
                pendingShare?.let { pendingShare = null; js("HimmaNative.onShared(${JSONObject.quote(it)})") }
                sendOpen()
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(view: WebView, cb: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
                fileCb?.onReceiveValue(null)
                fileCb = cb
                shotPick = null
                val types = params.acceptTypes.filter { it.contains('/') }.toTypedArray()
                val pick = params.createIntent().apply { if (types.size > 1) { type = "*/*"; putExtra(Intent.EXTRA_MIME_TYPES, types) } }
                if (params.isCaptureEnabled) {
                    // since the app has the camera permission in its list ("Sign language"), Android opens the camera app only when it is allowed
                    if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED && !permsAsking) {
                        shotPick = pick; permsAsking = true
                        requestPermissions(arrayOf(Manifest.permission.CAMERA), REQ_SHOT)
                        return true
                    }
                    if (openCamera()) return true
                }
                photo = null
                return try { startActivityForResult(pick, REQ_FILE); true }
                catch (_: Exception) { fileCb = null; false }
            }

            /** "I'm lost": only Himmapod's own page may ask where the phone is. */
            override fun onGeolocationPermissionsShowPrompt(origin: String?, callback: GeolocationPermissions.Callback?) {
                if (origin == null || callback == null) return
                if (Uri.parse(origin).host != HOST) { callback.invoke(origin, false, false); return }
                val fine = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                val coarse = checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
                if (fine || coarse) { callback.invoke(origin, true, false); return }
                geoCb?.invoke(geoOrigin, false, false)   // an older question that was never answered
                geoCb = callback; geoOrigin = origin
                if (permsAsking) geoWaiting = true else askGeo()
            }

            override fun onGeolocationPermissionsHidePrompt() { geoCb = null; geoOrigin = null; geoWaiting = false }

            /** "Sign language": only Himmapod's own page gets the camera, and only the camera (the microphone stays with Voice.kt). */
            override fun onPermissionRequest(request: PermissionRequest) {
                val own = request.origin?.let { it.scheme == "https" && it.host == HOST } == true
                if (own && !gone && !phoneLocked() && request.resources.contentEquals(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))) {   // "Sound alerts": only our own page, and only the microphone
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { try { request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) } catch (_: Exception) { } }
                    else { request.deny(); if (!permsAsking) askMic() }   // the page says: allow it, then tap again
                    return
                }
                if (!own || gone || phoneLocked() || PermissionRequest.RESOURCE_VIDEO_CAPTURE !in request.resources) { request.deny(); return }
                camAsk?.deny()   // an older question that was never answered
                camAsk = request; camRetry = 0
                askCam()
            }

            override fun onPermissionRequestCanceled(request: PermissionRequest) { if (camAsk === request) { camAsk = null; camWaiting = false } }
        }
        File(cacheDir, "photos").deleteRecursively()   // the last photo does not stay on the phone
        web.loadUrl(START)
    }

    /** App theme and time of day can change independently. Choose readable icons for each bar. */
    fun setSystemBars(top: Int, bottom: Int) {
        if (gone || isFinishing) return
        window.statusBarColor = top
        window.navigationBarColor = bottom
        val controller = WindowCompat.getInsetsController(window, web)
        controller.isAppearanceLightStatusBars = Color.luminance(top) > 0.179f
        controller.isAppearanceLightNavigationBars = Color.luminance(bottom) > 0.179f
    }

    /** The phone's own question about the camera comes first, once. Then the page gets the camera, or a no. */
    private fun askCam() {
        camWaiting = false
        if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { camAnswer(true); return }
        if (permsAsking) { camWaiting = true; return }
        permsAsking = true
        requestPermissions(arrayOf(Manifest.permission.CAMERA), REQ_CAM)
    }

    private fun camAnswer(ok: Boolean) {
        val r = camAsk ?: return
        camAsk = null
        try { if (ok && !gone && !phoneLocked()) r.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) else r.deny() } catch (_: Exception) { }
    }

    private fun askGeo() {
        geoWaiting = false; permsAsking = true
        requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), REQ_GEO)
    }

    /** Phone calls, WhatsApp, maps and other websites open in their own apps. */
    private fun openOutside(u: Uri) {
        if (u.scheme == "intent") {   // "Open TAMM": open the app; if it isn't installed, open the website
            val i = try { Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME) } catch (_: Exception) { null }
            if (i != null) {
                i.addCategory(Intent.CATEGORY_BROWSABLE); i.component = null; i.selector = null
                try { startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return } catch (_: Exception) { }
                val fb = i.getStringExtra("browser_fallback_url")?.let { Uri.parse(it) }
                if (fb != null && (fb.scheme == "https" || fb.scheme == "http")) { openOutside(fb); return }   // only a web page, never another intent
            }
            return
        }
        val i = when (u.scheme) {
            "tel" -> Intent(Intent.ACTION_DIAL, u)
            "sms", "smsto" -> {
                // some text-message apps ignore "?body=" in the link, so the message is also passed the classic way
                val ssp = u.schemeSpecificPart ?: ""
                val number = ssp.substringBefore('?')
                val body = Regex("[?&]body=([^&]*)").find(u.encodedSchemeSpecificPart ?: "")?.groupValues?.get(1)?.let { Uri.decode(it) }
                Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:" + Uri.encode(number, "+"))).apply { if (body != null) putExtra("sms_body", body) }
            }
            "mailto" -> Intent(Intent.ACTION_SENDTO, u)
            else -> Intent(Intent.ACTION_VIEW, u)
        }
        try { startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (_: Exception) { }
    }

    /** Google Maps, Waze or the phone's own map app, straight to the navigation. Only numbers inside the UAE box are used. */
    fun navigate(app: String, lat: Double, lon: Double, label: String): Boolean {
        if (gone || phoneLocked() || lat.isNaN() || lon.isNaN() || lat !in 22.0..27.0 || lon !in 51.0..57.0) return false
        val at = String.format(java.util.Locale.US, "%.6f,%.6f", lat, lon)
        val i = when (app) {
            "google" -> Intent(Intent.ACTION_VIEW, Uri.parse("google.navigation:q=$at&mode=d")).setPackage("com.google.android.apps.maps")
            "waze" -> Intent(Intent.ACTION_VIEW, Uri.parse("https://waze.com/ul?ll=$at&navigate=yes")).setPackage("com.waze")
            "device" -> Intent(Intent.ACTION_VIEW, Uri.parse("geo:$at?q=$at(" + Uri.encode(label.take(60)) + ")"))
            else -> return false
        }
        return try { startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true } catch (_: Exception) { false }
    }

    fun js(code: String) {
        runOnUiThread { if (pageReady && !gone) try { web.evaluateJavascript("try{$code}catch(e){}", null) } catch (_: Throwable) { } }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntent(intent)
    }

    private fun handleIntent(i: Intent?) {
        if (i == null) return
        if (i.action == Intent.ACTION_SEND) {   // shared from Google Maps (or any app): a place for the map
            val text = listOfNotNull(i.getStringExtra(Intent.EXTRA_SUBJECT), i.getStringExtra(Intent.EXTRA_TEXT)).joinToString("\n").take(2000)
            i.action = Intent.ACTION_MAIN
            if (text.isNotBlank()) { if (pageReady) js("HimmaNative.onShared(${JSONObject.quote(text)})") else pendingShare = text }
            return
        }
        i.getStringExtra(Reminders.OPEN)?.let { id ->   // a reminder in the notifications was tapped
            i.removeExtra(Reminders.OPEN)
            if (i.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY == 0) { pendingOpen = id.take(300); if (phoneLocked()) askUnlock() else sendOpen() }
        }
        if (!i.getBooleanExtra("wake", false)) return
        i.removeExtra("wake")
        onWake()
    }

    /** Tells the page which reminder was tapped: only when it is ready and the phone is unlocked. */
    private fun sendOpen() {
        val id = pendingOpen ?: return
        if (!pageReady || phoneLocked()) return
        pendingOpen = null
        js("HimmaNative.onReminderOpen&&HimmaNative.onReminderOpen(${JSONObject.quote(id)})")
    }

    /** The page is open in front, so it can show its own reminder card. */
    fun pageInFront(): Boolean = inForeground && pageReady && !gone

    /** "Hey Himma" was heard: show over the lock screen and start talking. */
    fun onWake() {
        runOnUiThread {
            talking = true
            if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true) }
            else { window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON) }
            try { getSystemService(NotificationManager::class.java).cancel(WakeWordService.ALERT_ID) } catch (_: Exception) { }
            if (pageReady) js("HimmaNative.onWake(${phoneLocked()})") else pendingWake = true
        }
    }

    /** Hands the page to Android's print screen; the page's print layout shows only the report. Nothing is sent anywhere. */
    fun printPage(title: String) {
        try {
            val name = title.take(60).ifBlank { "Himmapod" }
            val pm = getSystemService(android.print.PrintManager::class.java)
            pm.print(name, web.createPrintDocumentAdapter(name), android.print.PrintAttributes.Builder().build())
        } catch (_: Exception) { }
    }

    fun phoneLocked(): Boolean = try { getSystemService(KeyguardManager::class.java).isKeyguardLocked } catch (_: Exception) { false }

    /** Unlock with the phone's own PIN, fingerprint or face, then tell the page. */
    fun askUnlock() {
        if (!phoneLocked()) { js("HimmaNative.onUnlocked()"); return }
        try {
            getSystemService(KeyguardManager::class.java).requestDismissKeyguard(this, object : KeyguardManager.KeyguardDismissCallback() {
                override fun onDismissSucceeded() { js("HimmaNative.onUnlocked()"); sendOpen() }
                override fun onDismissError() { sendOpen() }   // it was open already
            })
        } catch (_: Exception) { }
    }

    fun conversationEnded() {
        talking = false
        if (Build.VERSION.SDK_INT >= 27) setShowWhenLocked(false)
        else { window.clearFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED) }
        WakeWordService.current?.resume()
    }

    fun setWake(on: Boolean) {
        prefs(this).edit().putBoolean("wake_on", on).apply()
        if (on) {
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { prefs(this).edit().putBoolean("wake_wait", true).apply(); askMic(true); return }
            wakeFiles()
            startWake()
            askMic(true)   // the microphone is allowed already: asks only for notifications, if they are missing
        } else {
            try { startService(Intent(this, WakeWordService::class.java).setAction(WakeWordService.ACTION_OFF)) } catch (_: Exception) { }
        }
    }

    /** "Hey Himma" is switched on and the microphone is allowed, but its listener was never downloaded: get it now (also when the permission came later). */
    private fun wakeFiles() {
        if (!wakeWanted(this) || checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return
        prefs(this).edit().remove("wake_wait").apply()
        if (!WakeWordService.modelReady(this)) try { WakeWordService.download(this) } catch (_: Exception) { }
    }

    private fun startWake() {
        if (!wakeWanted(this) || !WakeWordService.modelReady(this)) return
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return
        try { startForegroundService(Intent(this, WakeWordService::class.java)) } catch (_: Exception) { }
    }

    /** notes = also ask for notifications ("Hey Himma" needs them). The first start asks only for the microphone. */
    fun askMic(notes: Boolean = false) {
        val want = mutableListOf(Manifest.permission.RECORD_AUDIO)
        if (notes && Build.VERSION.SDK_INT >= 33) want.add(Manifest.permission.POST_NOTIFICATIONS)
        val missing = want.filter { checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isNotEmpty()) { permsAsking = true; requestPermissions(missing.toTypedArray(), REQ_PERMS) }
    }

    /** Only when the person or family switched "Send SMS by voice" on. The page is told the answer. */
    fun askSms() {
        if (sms.state() != "ask") { js("HimmaNative.onSmsPermission(${sms.state() == "ok"})"); return }
        permsAsking = true
        requestPermissions(arrayOf(Manifest.permission.SEND_SMS), REQ_SMS)
    }

    /** Reminders were switched on: ask for notifications if needed, then tell the page. */
    fun askReminders() {
        remWaiting = false
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            if (permsAsking) { remWaiting = true; return }
            permsAsking = true
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), REQ_REM)
        } else remindersReady()
    }

    /** "My calendar" was switched on and the person said yes: Android's own question. The page is told the answer. */
    fun askCalendar() {
        calWaiting = false
        if (PhoneCalendar.allowed(this)) { tellCalendar(); return }
        if (permsAsking) { calWaiting = true; return }
        permsAsking = true
        requestPermissions(arrayOf(Manifest.permission.READ_CALENDAR), REQ_CAL)
    }

    private fun tellCalendar() { calRetry = 0; js("HimmaNative.onCalendar&&HimmaNative.onCalendar(${PhoneCalendar.allowed(this)})") }

    /** "Himma starts the call": Android's own question, only after the person said yes in the page. The page is told the answer. */
    fun askCall() {
        if (Calls.state(this) != "ask" || permsAsking) { tellCall(); return }
        permsAsking = true
        requestPermissions(arrayOf(Manifest.permission.CALL_PHONE), REQ_CALL)
    }

    private fun tellCall() { js("HimmaNative.onCallPermission&&HimmaNative.onCallPermission(${Calls.state(this) == "ok"})") }

    /** "Use my phone contacts" was switched on: Android's own question. The page is told the answer. */
    fun askBook() {
        bookWaiting = false
        if (PhoneBook.allowed(this)) { tellBook(); return }
        if (permsAsking) { bookWaiting = true; return }
        permsAsking = true
        requestPermissions(arrayOf(Manifest.permission.READ_CONTACTS), REQ_BOOK)
    }

    private fun tellBook() { bookRetry = 0; js("HimmaNative.onBookPermission&&HimmaNative.onBookPermission(${PhoneBook.allowed(this)})") }

    /** The phone app has the microphone now. "Hey Himma" listens again when no call is going on. */
    fun callStarted() {
        web.postDelayed({ WakeWordService.current?.pause() }, 250)   // after the end of the talk, which starts it again (resume waits 400)
        web.postDelayed({ wakeAfterCall() }, 8000)
    }

    private fun wakeAfterCall() {
        if (gone) { WakeWordService.current?.resume(); return }
        val free = try { getSystemService(android.media.AudioManager::class.java).mode == android.media.AudioManager.MODE_NORMAL } catch (_: Exception) { true }
        if (!free) { web.postDelayed({ wakeAfterCall() }, 5000); return }
        if (!talking) WakeWordService.current?.resume()   // a new talk with Himma has the microphone: it starts "Hey Himma" again at its end
    }

    /** The person picks one contact in Android's own list. */
    fun pickContact() {
        if (!canLeave()) return
        try { startActivityForResult(Calls.pick(), REQ_CONTACT) } catch (_: Exception) { js("HimmaNative.onContactFail&&HimmaNative.onContactFail()") }
    }

    /** Another app may be opened now: the app is alive and the phone is not locked. */
    fun canLeave(): Boolean = !gone && !phoneLocked()

    private fun remindersReady() { remRetry = 0; Reminders.setOn(this, Reminders.allowed(this)); tellReminders() }

    fun tellReminders() {
        val s = Reminders.state(this)
        Reminders.told = s
        js("HimmaNative.onReminders&&HimmaNative.onReminders($s)")
    }

    private fun askFirstPermissions() {
        if (prefs(this).getBoolean("asked", false)) return
        prefs(this).edit().putBoolean("asked", true).apply()
        askMic()
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        permsAsking = false
        if (requestCode == REQ_PERMS) { wakeFiles(); startWake(); js("HimmaNative.onPermissions()") }
        if (requestCode == REQ_SMS) js("HimmaNative.onSmsPermission(${sms.state() == "ok"})")
        if (requestCode == REQ_REM) {
            if (grantResults.isEmpty() && remRetry++ < 1) { askReminders(); return }   // the question was interrupted: ask again
            remindersReady()
        }
        if (requestCode == REQ_GEO) {
            val ok = grantResults.any { it == PackageManager.PERMISSION_GRANTED }
            val origin = geoOrigin
            if (grantResults.isEmpty() && geoCb != null && geoRetry++ < 1) { askGeo(); return }   // the question was interrupted: ask again
            geoCb?.invoke(origin, ok, false)
            geoCb = null; geoOrigin = null; geoRetry = 0
        }
        if (requestCode == REQ_CAL) {
            if (grantResults.isEmpty() && calRetry++ < 1) { askCalendar(); return }   // the question was interrupted: ask again
            tellCalendar()
        }
        if (requestCode == REQ_CALL) tellCall()
        if (requestCode == REQ_BOOK) {
            if (grantResults.isEmpty() && bookRetry++ < 1) { askBook(); return }   // the question was interrupted: ask again
            tellBook()
        }
        if (requestCode == REQ_SHOT) {   // "Take a photo": the camera app, or the list of pictures when the answer was no
            val pick = shotPick
            shotPick = null
            if (pick != null && fileCb != null && !openCamera()) try { startActivityForResult(pick, REQ_FILE) } catch (_: Exception) { fileCb?.onReceiveValue(null); fileCb = null }
        }
        if (requestCode == REQ_CAM) {
            if (grantResults.isEmpty() && camAsk != null && camRetry++ < 1) { askCam(); return }   // the question was interrupted: ask again
            camAnswer(checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED)
        }
        if (geoWaiting && geoCb != null) askGeo() else if (camWaiting && camAsk != null) askCam() else if (remWaiting) askReminders() else if (calWaiting) askCalendar() else if (bookWaiting) askBook()
    }

    private fun photoUri(f: File): Uri = FileProvider.getUriForFile(this, "$packageName.photos", f)

    /** "Take a photo": the phone's own camera app writes into one private file of Himmapod, not into the gallery. */
    private fun openCamera(): Boolean = try {
        val f = File(File(cacheDir, "photos").apply { mkdirs() }, "photo.jpg")
        f.delete()
        val go = Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photoUri(f))
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
        go.clipData = ClipData.newRawUri("", photoUri(f))
        photo = f
        startActivityForResult(go, REQ_FILE)
        true
    } catch (_: Exception) { photo = null; false }   // no camera app: the file list opens instead

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_FILE) {
            val taken = photo
            photo = null
            val result = if (taken == null) WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                else if (resultCode == RESULT_OK && taken.length() > 0) arrayOf(photoUri(taken)) else null
            fileCb?.onReceiveValue(result)
            fileCb = null
        }
        if (requestCode == REQ_CONTACT && resultCode == RESULT_OK) {
            val c = Calls.picked(this, data?.data)
            js(if (c.isEmpty()) "HimmaNative.onContactFail&&HimmaNative.onContactFail()" else "HimmaNative.onContact&&HimmaNative.onContact($c)")
        }
    }

    private fun lostPage(crashed: Boolean) {
        pageGone = true; pageReady = false
        Crash.note(this, (if (crashed) "the page stopped" else "Android closed the page to get memory") + (if (inForeground) ", app open" else ", in the background"))
        try { voice.stopListening(); voice.earsStop() } catch (_: Throwable) { }
        try { (web.parent as? ViewGroup)?.removeView(web); web.destroy() } catch (_: Throwable) { }
        if (!inForeground || gone) return   // in the background: when the app is opened again
        val now = System.currentTimeMillis()
        if (now - lostAt < 8000) finish() else { lostAt = now; openPage() }   // two times at once: stop here, not again and again
    }

    /** The app is not on the screen, or the phone needs memory: the page lets go of what it can make again. */
    override fun onTrimMemory(level: Int) {
        super.onTrimMemory(level)
        if (gone || pageGone) return
        if (level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND || level == ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL) { js("HimmaNative.onTrim&&HimmaNative.onTrim()"); try { web.clearCache(false) } catch (_: Throwable) { } }
    }

    override fun onResume() {
        super.onResume()
        inForeground = true
        if (pageGone) openPage()
        if (prefs(this).getBoolean("wake_wait", false)) wakeFiles()   // the microphone was allowed in Android's own settings
        startWake()
        js("HimmaNative.onResume(${phoneLocked()})")
        Reminders.resume(this)
        if (pageReady && Reminders.told.isNotEmpty() && Reminders.told != Reminders.state(this)) tellReminders()
        sendOpen()
    }

    override fun onPause() {
        voice.earsStop()
        inForeground = false
        // another app or a call: the microphone closes. A short pause while the screen wakes up ("Hey Himma") does not count.
        web.postDelayed({ if (!inForeground && !gone && voice.listening) { voice.stopListening(); js("HimmaNative.onListenEnd('closed')") } }, 900)
        WakeWordService.current?.bargeStop()
        super.onPause()
        Reminders.leave(this)
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() = handleBack()

    private fun handleBack() {
        if (gone) return
        if (!pageReady) { moveTaskToBack(true); return }
        // Only an explicit "false" from the app means we have reached the root.
        web.evaluateJavascript("window.HimmaNative && HimmaNative.back()") { r ->
            if (!gone && r == "false") moveTaskToBack(true)
        }
    }

    override fun onDestroy() {
        gone = true
        voice.destroy()
        if (instance?.get() === this) instance = null
        if (!pageGone) web.destroy()
        super.onDestroy()
    }
}

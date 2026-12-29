package com.jpsums.himma
object R { object drawable { const val ic_notify = 1 } }
class MainActivity { var front = true; val calls = mutableListOf<String>(); fun pageInFront() = front; fun js(s: String) { calls += s }; companion object { @JvmStatic var inForeground = false; var instance: java.lang.ref.WeakReference<MainActivity>? = null } }

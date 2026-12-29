package android.os
class Bundle { val m = HashMap<String, Int>(); fun putInt(k: String, v: Int) { m[k] = v }; fun getInt(k: String) = m[k] ?: 0 }
object Build { object VERSION { @JvmField var SDK_INT = 34 } }
class Looper { companion object { fun getMainLooper() = Looper() } }
class Handler(l: Looper) { fun postDelayed(r: Runnable, d: Long) = later.add(r); companion object { val later = mutableListOf<Runnable>() } }
class PowerManager { val isInteractive get() = android.content.World.screen }
class UserManager { val isUserUnlocked get() = android.content.World.unlockedOnce }

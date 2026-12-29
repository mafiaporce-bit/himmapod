package androidx.core.view
import android.view.View
import android.view.Window
class WindowInsetsControllerCompat { var isAppearanceLightStatusBars = false; var isAppearanceLightNavigationBars = false }
object WindowCompat { @JvmStatic fun getInsetsController(w: Window, v: View) = WindowInsetsControllerCompat(); @JvmStatic fun setDecorFitsSystemWindows(w: Window, b: Boolean) {} }

package androidx.webkit
import android.content.Context
import android.net.Uri
import android.webkit.WebResourceResponse
class WebViewAssetLoader { interface PathHandler; class AssetsPathHandler(c: Context) : PathHandler
  class Builder { fun addPathHandler(p: String, h: PathHandler) = this; fun build() = WebViewAssetLoader() }
  fun shouldInterceptRequest(u: Uri): WebResourceResponse? = null }

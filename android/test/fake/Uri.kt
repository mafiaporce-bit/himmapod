package android.net
data class Uri(val s: String) { override fun toString() = s
 companion object { fun parse(s: String) = Uri(s); fun encode(s: String): String = java.net.URLEncoder.encode(s, "UTF-8") } }

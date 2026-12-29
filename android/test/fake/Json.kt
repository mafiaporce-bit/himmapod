package org.json
class JSONException(m: String) : Exception(m)
private fun q(s: String) = buildString { append('"'); for (c in s) when { c == '"' || c == '\\' -> { append('\\'); append(c) }; c < ' ' -> append("\\u%04x".format(c.code)); else -> append(c) }; append('"') }
private fun w(v: Any?): String = when (v) { null, JSONObject.NULL -> "null"; is String -> q(v); else -> v.toString() }
private class P(val s: String) { var i = 0
  fun ws() { while (i < s.length && s[i].isWhitespace()) i++ }
  fun v(): Any? { ws(); if (i >= s.length) throw JSONException("end"); return when (s[i]) { '{' -> o(); '[' -> a(); '"' -> str(); else -> { val b = i; while (i < s.length && s[i] !in ",]} \n") i++
      when (val x = s.substring(b, i)) { "true" -> true; "false" -> false; "null" -> JSONObject.NULL; else -> x.toLongOrNull() ?: x.toDoubleOrNull() ?: throw JSONException("bad $x") } } } }
  fun str(): String { i++; val b = StringBuilder(); while (s[i] != '"') { if (s[i] == '\\') { i++; when (s[i]) { 'u' -> { b.append(s.substring(i + 1, i + 5).toInt(16).toChar()); i += 4 }; 'n' -> b.append('\n'); else -> b.append(s[i]) } } else b.append(s[i]); i++ }; i++; return b.toString() }
  fun o(): JSONObject { val r = JSONObject(); i++; ws(); if (s[i] == '}') { i++; return r }; while (true) { ws(); if (s[i] != '"') throw JSONException("key"); val k = str(); ws(); if (s[i++] != ':') throw JSONException(":"); r.put(k, v()); ws(); if (s[i++] == '}') return r } }
  fun a(): JSONArray { val r = JSONArray(); i++; ws(); if (s[i] == ']') { i++; return r }; while (true) { r.put(v()); ws(); if (s[i++] == ']') return r } } }
class JSONObject() { val m = LinkedHashMap<String, Any?>()
  constructor(s: String) : this() { val p = P(s); p.ws(); if (p.i >= s.length || s[p.i] != '{') throw JSONException("no object"); m.putAll(p.o().m) }
  fun put(k: String, v: Any?): JSONObject { m[k] = v; return this }
  fun isNull(k: String) = m[k] == null || m[k] === NULL
  fun optString(k: String, d: String = "") = m[k]?.toString() ?: d
  fun optLong(k: String, d: Long = 0) = (m[k] as? Number)?.toLong() ?: d
  fun optBoolean(k: String) = m[k] == true; fun getBoolean(k: String) = m[k] as Boolean
  fun optJSONObject(k: String) = m[k] as? JSONObject; fun optJSONArray(k: String) = m[k] as? JSONArray
  override fun toString() = m.entries.joinToString(",", "{", "}") { q(it.key) + ":" + w(it.value) }
  companion object { @JvmField val NULL = Any(); @JvmStatic fun quote(s: String) = q(s) } }
class JSONArray() { val l = ArrayList<Any?>()
  constructor(s: String) : this() { val p = P(s); p.ws(); if (p.i >= s.length || s[p.i] != '[') throw JSONException("no array"); l.addAll(p.a().l) }
  fun put(v: Any?): JSONArray { l.add(v); return this }
  fun length() = l.size; fun optJSONObject(i: Int) = l.getOrNull(i) as? JSONObject; fun getString(i: Int) = l[i] as String; fun getJSONObject(i: Int) = l[i] as JSONObject
  override fun toString() = l.joinToString(",", "[", "]") { w(it) } }

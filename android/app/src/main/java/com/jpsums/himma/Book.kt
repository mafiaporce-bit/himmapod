package com.jpsums.himma

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.provider.ContactsContract.CommonDataKinds.Phone
import org.json.JSONArray
import org.json.JSONObject
import java.text.Normalizer
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger

/**
 * "Use my phone contacts" (src/book.js): looks for one name in the phone's own contacts, every time again.
 * Only reading. Nothing is copied, stored, logged or sent, and the whole list never goes to the page:
 * at most 8 people that fit, each with at most 4 numbers. The page decides who is meant and always asks when it is not sure.
 */
object PhoneBook {
    private const val PEOPLE = 8
    private const val NUMBERS = 4
    private val work = Executors.newSingleThreadExecutor()
    private val newest = AtomicInteger()

    private class Person(val name: String, val score: Int, val numbers: MutableList<Pair<String, String>> = mutableListOf())

    fun allowed(c: Context): Boolean = c.checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED

    /**
     * words = one name, or some words for the same person with | between them ("mom|mum|mama").
     * whole = only these whole words (short words like "ma" fit too many names).
     * done gets [{"i":"12","n":"John Test","p":"050 000 0001","t":"Mobile"}], the best first. "[]" = nobody, not allowed, or the phone is locked.
     */
    fun find(a: MainActivity, words: String, whole: Boolean, done: (String) -> Unit) {
        val mine = newest.incrementAndGet()
        try {
            work.execute {
                val out = try {
                    if (mine != newest.get() || a.phoneLocked() || !allowed(a)) "[]" else read(a, words, whole)
                } catch (_: Exception) { "[]" }
                done(if (a.phoneLocked()) "[]" else out)
            }
        } catch (_: Exception) { done("[]") }
    }

    private fun read(c: Context, words: String, whole: Boolean): String {
        val asked = words.take(600).split('|').map { norm(it) }.filter { it.isNotEmpty() }.distinct().take(50)
        if (asked.isEmpty()) return "[]"
        val people = HashMap<Long, Person>()
        val cols = arrayOf(Phone.CONTACT_ID, Phone.DISPLAY_NAME, Phone.NUMBER, Phone.TYPE, Phone.LABEL)
        c.contentResolver.query(Phone.CONTENT_URI, cols, null, null, null)?.use {
            while (it.moveToNext()) {
                val name = it.getString(1) ?: continue
                val number = it.getString(2) ?: continue
                val type = if (it.isNull(3)) 0 else it.getInt(3)
                if (type == Phone.TYPE_FAX_HOME || type == Phone.TYPE_FAX_WORK || type == Phone.TYPE_OTHER_FAX || type == Phone.TYPE_PAGER) continue
                val id = it.getLong(0)
                val p = people.getOrPut(id) { val n = norm(name); Person(name, asked.maxOf { q -> score(n, q, whole) }) }
                if (p.score > 0 && p.numbers.size < NUMBERS * 3) p.numbers.add(Pair(number, kind(type, it.getString(4))))
            }
        }
        val out = JSONArray()
        people.entries.filter { it.value.score > 0 }
            .sortedWith(compareByDescending<Map.Entry<Long, Person>> { it.value.score }.thenBy { it.value.name.length }.thenBy { it.value.name })
            .take(PEOPLE)
            .forEach { e ->
                // the same number often comes twice (WhatsApp, two accounts)
                e.value.numbers.distinctBy { n -> n.first.filter { ch -> ch.isDigit() }.takeLast(9) }.sortedBy { n -> if (n.second == "Mobile") 0 else 1 }.take(NUMBERS).forEach { n ->
                    out.put(JSONObject().put("i", e.key.toString()).put("n", e.value.name.take(80)).put("p", n.first.take(40)).put("t", n.second))
                }
            }
        return out.toString()
    }

    private fun kind(type: Int, label: String?): String = when (type) {
        Phone.TYPE_MOBILE -> "Mobile"
        Phone.TYPE_WORK_MOBILE -> "Work mobile"
        Phone.TYPE_WORK, Phone.TYPE_COMPANY_MAIN -> "Work"
        Phone.TYPE_HOME -> "Home"
        Phone.TYPE_MAIN -> "Main"
        Phone.TYPE_CUSTOM -> (label ?: "").trim().take(20).ifEmpty { "Other" }
        else -> "Other"
    }

    /** 0 = no. The page looks again and more exactly, so this may find a little too much. */
    private fun score(name: String, q: String, whole: Boolean): Int {
        if (name.isEmpty()) return 0
        if (name == q) return 7
        if (" $name ".contains(" $q ")) return 6
        if (whole) return 0
        val nw = name.split(' ')
        val qw = q.split(' ')
        if (qw.all { w -> nw.any { it.startsWith(w) } }) return 5
        val ns = nw.map { sound(it) }
        val qs = qw.map { sound(it) }
        if (qs.all { s -> s.isNotEmpty() && ns.contains(s) }) return 4
        if (qs.all { s -> s.length >= 4 && ns.any { it.length >= 4 && far(it, s) <= 1 } }) return 3
        return if (q.length >= 3 && name.contains(q)) 1 else 0
    }

    private val marks = Regex("\\p{M}+")
    private val quotes = Regex("['’‘`]")
    private val signs = Regex("[^\\p{L}\\p{N}]+")

    private fun norm(x: String): String =
        Normalizer.normalize(x, Normalizer.Form.NFKD).replace(marks, "").lowercase(Locale.ROOT).replace(quotes, "").replace(signs, " ").trim()

    private val soundK = Regex("kh|ck|q|c(?!h)")
    private val soundI = Regex("ee|ie|y|i")
    private val soundU = Regex("oo|ou|u|o")
    private val twice = Regex("(.)\\1+")
    private val softH = Regex("(?<=.)h$|(?<=[aiu])h(?=[^aiu])")

    /** the same rules as Call.sound in src/calls.js: Shama and Shamma, John and Jon */
    private fun sound(x: String): String =
        x.replace("ph", "f").replace(soundK, "k").replace("z", "s").replace(soundI, "i").replace(soundU, "u").replace("e", "a").replace(twice, "$1").replace(softH, "")

    /** how many letters are different */
    private fun far(a: String, b: String): Int {
        if (Math.abs(a.length - b.length) > 1) return 9
        var old = IntArray(b.length + 1) { it }
        for (i in 1..a.length) {
            val now = IntArray(b.length + 1)
            now[0] = i
            for (j in 1..b.length) now[j] = minOf(old[j] + 1, now[j - 1] + 1, old[j - 1] + (if (a[i - 1] == b[j - 1]) 0 else 1))
            old = now
        }
        return old[b.length]
    }
}

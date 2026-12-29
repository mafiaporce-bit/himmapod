import android.app.*; import android.content.*; import android.os.*
import com.jpsums.himma.*
import org.json.*
import java.time.*
var ok = 0; var bad = 0
fun t(n: String, c: Boolean) { if (c) ok++ else { bad++; println("FAIL $n\n   log=${World.log}") } }
val c = Context(); val W = World
fun now() = System.currentTimeMillis()
fun reborn() { // the process ended: only what was written stays
  for ((k, v) in mapOf("loaded" to false, "on" to false, "lastPlan" to null, "armed" to -1L, "watching" to false, "st" to RemState())) Reminders::class.java.getDeclaredField(k).apply { isAccessible = true }.set(Reminders, v); W.dyn.clear(); MainActivity.instance = null }
fun at(min: Long) = LocalDateTime.now().plusMinutes(min).let { it.toLocalDate().toString() to it.toLocalTime().toString().take(5) }
fun item(id: String, min: Long, title: String = "Title $id", due: Long = 0) = at(min).let { (d, h) -> """{"id":"$id|$d","date":"$d","time":"$h","title":"$title","body":"Body $id"${if (due > 0) ",\"due\":$due" else ""}}""" }
fun plan(vararg i: String, inApp: Boolean = false, more: Boolean = false, done: String = "Done!") = Reminders.plan(c, """{"v":1,"texts":{"channel":"Reminders","private":"PRIVATE","done":"$done","later":"Later!","renew":"RENEW"},"inApp":$inApp,"more":$more,"until":"2099-01-01","items":[${i.joinToString(",")}]}""")
fun send(a: String?, i: Intent = Intent(c, ReminderReceiver::class.java).setAction(a ?: "")) = ReminderReceiver().onReceive(c, i)
fun alarm(): Triple<Long, Boolean, PendingIntent>? = W.alarms.entries.firstOrNull { "REM_ALARM" in it.key }?.value
fun ring() = send(null, alarm()!!.third.i)
fun tap(tag: String, n: Int) = send(null, W.notes[tag]!!.acts[n].pi.i)
fun wipe() { Reminders.setOn(c, false); Reminders.take(c); reborn(); W.notes.clear(); W.log.clear(); W.locked = false; W.screen = true; W.unlockedOnce = true; W.started.clear(); W.exact = true; Build.VERSION.SDK_INT = 34; Reminders.setOn(c, true) }
fun k(id: String, min: Long) = "rem:$id|${at(min).first}"
fun main() {
  t("off at first", JSONObject(Reminders.state(c)).let { !it.getBoolean("on") && it.getBoolean("allowed") && it.getBoolean("exact") && it.getBoolean("channel") && it.optLong("api") == 1L })
  plan(item("a", 5)); t("plan ignored while off", alarm() == null)
  wipe(); plan(item("p", -5), item("a", 5)); t("alarm", alarm()!!.second && W.log.isEmpty())
  // quickly many times: one alarm, no more writes
  var s0 = W.sets; var c0 = W.commits; val same = arrayOf(item("p", -5), item("a", 5)); repeat(50) { plan(*same) }; t("same plan 50x", W.sets == s0 && W.commits <= c0 + 2)
  s0 = W.sets; repeat(20) { plan(item("p", -5), item("a", 5), item("z$it", 9)) }; t("other plan, same moment: not armed again", W.sets == s0)
  // two at once, with the process ended in between
  val due = now() + 60; plan(item("a", -3, due = due), item("b", -3, due = due), item("n", 30)); reborn(); Thread.sleep(80); ring()
  t("two rang once", W.log.count { it.startsWith("RING") } == 2); t("full text", W.notes[k("a", -3)]!!.let { it.title == "Title a" && it.text == at(-3).second + " · Body a" && it.vis == 0 && it.pub!!.title == "PRIVATE" && it.pub!!.text == null && it.acts.map { x -> x.name } == listOf("Done!", "Later!") && it.acts[0].auth && !it.acts[1].auth })
  val keys = W.notes.values.flatMap { n -> n.acts.map { it.pi.key } + n.go!!.key }; t("buttons all different, immutable", keys.toSet().size == 6 && W.notes.values.all { n -> n.acts.all { it.pi.flags and 2 != 0 } })
  t("next is n", alarm()!!.first > now() + 28 * 60000); ring(); t("nothing twice", W.log.count { it.startsWith("RING") } == 2)
  // silent update of words, swiped ones do not come back
  W.notes.remove(k("b", -3)); plan(item("a", -3, "New title", due), item("b", -3, "New b", due)); t("silent update", W.log.last() == "silent ${k("a", -3)} New title" && k("b", -3) !in W.notes)
  // locked and unlocked
  W.screen = false; W.dyn.forEach { it.onReceive(c, Intent(c, null).setAction("off")) }; t("private on lock", W.notes[k("a", -3)]!!.let { it.title == "PRIVATE" && it.text == null && it.acts.size == 2 && it.vis == 1 } && W.log.last().startsWith("silent"))
  W.screen = true; W.locked = true; W.dyn.forEach { it.onReceive(c, Intent(c, null).setAction("on")) }; t("still private", W.notes[k("a", -3)]!!.title == "PRIVATE")
  W.locked = false; W.dyn.forEach { it.onReceive(c, Intent(c, null).setAction("present")) }; t("full after unlock", W.notes[k("a", -3)]!!.title == "New title")
  // later + done with the app closed, taken once
  reborn(); tap(k("a", -3), 1); t("later: gone, armed in 10 min", k("a", -3) !in W.notes && alarm()!!.first in now() + 595000..now() + 601000)
  val ans = JSONArray(Reminders.take(c)); t("take", ans.length() == 1 && ans.getJSONObject(0).let { it.optString("act") == "later" && it.optLong("due") - it.optLong("at") == 600000L && it.optString("id") == "a|${at(-3).first}" }); t("taken once", Reminders.take(c) == "[]")
  reborn(); Reminders.resume(c); t("later stays after take and process end", alarm()!!.first in now() + 590000..now() + 601000)
  wipe(); plan(item("a", -2, due = now() + 30)); Thread.sleep(40); ring(); val act = MainActivity(); act.front = false; MainActivity.instance = java.lang.ref.WeakReference(act)
  val old = W.notes[k("a", -2)]!!.acts[0].pi.i; tap(k("a", -2), 0); t("done tells the page", act.calls.single().contains("onReminderAnswer") && W.notes.isEmpty()); send(null, old); t("double tap: one answer", JSONArray(Reminders.take(c)).length() == 1)
  // in front
  act.front = true; act.calls.clear(); plan(item("f", -2, due = now() + 30), inApp = true); Thread.sleep(40); ring(); t("in front: page card, no note", act.calls.single().contains("onReminderDue(\"f|") && W.notes.isEmpty())
  plan(item("g", -2, due = now() + 30), inApp = true); Thread.sleep(40); W.locked = true; ring(); t("in front but locked: note", W.notes.values.single().title == "PRIVATE"); W.locked = false
  // plan that arrives late still shows the old due one, and removes the gone one
  wipe(); val d2 = now() + 30; plan(item("a", -1, due = d2), item("b", -1, due = d2)); Thread.sleep(40); plan(item("a", -1, due = d2), item("x", -1)); t("old due first", W.log == listOf("RING ${k("a", -1)} Title a")); plan(item("x", -1)); t("gone: removed", W.notes.isEmpty())
  // restart: before the first unlock
  wipe(); plan(item("a", -1, due = now() + 30)); reborn(); W.alarms.clear(); W.unlockedOnce = false; W.locked = true; Thread.sleep(40); send("lboot"); t("direct boot: private", W.notes.values.single().title == "PRIVATE")
  t("no words in the open storage", !W.de.toString().contains("Title") && !W.de.toString().contains("Body"))
  tap(k("a", -1), 1); t("direct boot: later works", W.notes.isEmpty() && alarm() != null); t("direct boot: answer waits", JSONArray(Reminders.take(c)).length() == 1)
  plan(item("q", 5)); t("plan before unlock does no harm", true)
  wipe(); plan(item("a", -1, due = now() + 30)); reborn(); W.unlockedOnce = false; W.locked = true; Thread.sleep(40); send("lboot"); reborn(); W.unlockedOnce = true; W.locked = false; send("boot"); t("after unlock: full, silent", W.log.map { it.substringBefore(' ') } == listOf("RING", "silent") && W.notes.values.single().title == "Title a")
  // missed more than an hour ago
  wipe(); plan(item("m", -200, due = now() + 30)); W.de["himma_rem"]!!.let { it["state"] = (it["state"] as String).replace(Regex("\"due\":\\d+"), "\"due\":${now() - 3700000}").replace(Regex("\"seen\":\\d+"), "\"seen\":${now() - 9000000}") }; reborn(); send("boot"); t("61 min late: not shown", W.notes.isEmpty() && alarm() == null)
  // Android 11: done on a locked phone opens the app
  wipe(); Build.VERSION.SDK_INT = 30; plan(item("a", -1, due = now() + 30)); Thread.sleep(40); ring(); W.locked = true; tap(k("a", -1), 0); t("11 locked: opens app", W.started.single().getStringExtra(Reminders.OPEN) == "a|${at(-1).first}" && W.notes.size == 1); W.dyn.forEach { it.onReceive(c, Intent(c, null).setAction("off")) }; t("11 locked: button is an activity", W.notes.values.single().acts[0].pi.kind == "a" && W.notes.values.single().acts[1].pi.kind == "b")
  // no exact alarms, clock change, switch off
  wipe(); W.exact = false; plan(item("a", 5)); t("not exact", alarm()!!.second.not()); W.exact = true; send("exact"); t("exact again", alarm()!!.second); s0 = W.sets; send("tz"); send("time"); send("repl"); t("armed again after news", W.sets == s0 + 3)
  s0 = W.sets; Reminders.resume(c); t("resume: nothing to do", W.sets == s0); W.alarms.clear(); reborn(); Reminders.resume(c); t("after force stop", alarm() != null)
  // test reminder
  Reminders.test(c, """{"title":"Try","body":"it"}"""); val ta = W.alarms.entries.single { "REM_TEST" in it.key }.value; t("test in 10 s", ta.first in now() + 9000..now() + 10000 && ta.second); reborn(); send(null, ta.third.i); t("test shown", W.notes["rem-test"]!!.let { it.title == "Try" && it.text!!.endsWith(" · it") && it.go!!.i.getStringExtra(Reminders.OPEN) == null }); tap("rem-test", 0); t("test closes, no answer", W.notes.isEmpty() && Reminders.take(c) == "[]")
  // end of the plan
  W.de["himma_rem"]!!.let { it["state"] = JSONObject(it["state"] as String).put("items", JSONArray()).put("more", true).put("until", LocalDate.now().minusDays(1).toString()).toString() }; reborn(); Reminders.resume(c)
  val h = LocalTime.now(); t("renew", if (h.hour == 10) W.notes["rem-renew"]?.title == "RENEW" else W.notes.isEmpty() && Instant.ofEpochMilli(alarm()!!.first).atZone(ZoneId.systemDefault()).let { it.hour == 10 && it.minute == 0 })
  // many at once on lock: in small groups
  wipe(); val dm = now() + 40; plan(*(0 until 10).map { item("m$it", -1, due = dm) }.toTypedArray()); Thread.sleep(50); ring(); W.log.clear(); W.locked = true; W.dyn.forEach { it.onReceive(c, Intent(c, null).setAction("off")) }; t("4 first", W.log.size == 4); while (Handler.later.isNotEmpty()) Handler.later.removeAt(0).run(); t("then all", W.log.size == 10 && W.notes.values.all { it.title == "PRIVATE" })
  // switch off, refused permission, bad input
  Reminders.setOn(c, false); t("off clears all", W.notes.isEmpty() && W.alarms.isEmpty() && W.ce["himma_rem_text"]!!.isEmpty() && !W.de.toString().contains("m1|")); W.perm = false; t("not allowed", !Reminders.allowed(c)); W.perm = true
  wipe(); plan(item("a", 5)); for (x in listOf("", "{", "[]", "null", "{\"items\":3}", "{}")) Reminders.plan(c, x); t("bad plans ignored", alarm() != null)
  Reminders.plan(c, """{"items":[{"id":"q","date":"x","time":"y"},{"id":null},5,${item("w", 7)}]}"""); t("bad items skipped", alarm()!!.first > now() + 6 * 60000 && W.de.toString().contains("w|") && !W.de.toString().contains("\"id\":\"q\""))
  send(null, Intent(c, ReminderReceiver::class.java)); send("com.jpsums.himma.REM_DONE"); W.de["himma_rem"]!!["state"] = "broken"; reborn(); send("boot"); t("broken storage: no crash", JSONObject(Reminders.state(c)).getBoolean("on"))
  // left without an answer
  fun g() = W.alarms.entries.firstOrNull { "REM_GUARD" in it.key }?.value
  wipe(); W.alarms.clear(); val m2 = MainActivity(); m2.front = true; MainActivity.instance = java.lang.ref.WeakReference(m2); plan(item("card", -1, due = now() + 30), inApp = true); Thread.sleep(40); ring(); t("card: no note", W.notes.isEmpty())
  m2.front = false; Reminders.left(c); t("left: goes on as a note", W.notes.values.single().let { it.title == "Title card" && it.group != null && it.acts.size == 2 }); Reminders.left(c); t("only once", W.log.count { "card" in it } == 1)
  t("guard is set", g()!!.first in now() + 14000..now() + 15100)
  wipe(); W.alarms.clear(); plan(item("ans", -1, due = now() + 30), inApp = true); m2.front = true; MainActivity.instance = java.lang.ref.WeakReference(m2); Thread.sleep(40); ring(); plan(item("later", 5), inApp = true); m2.front = false; Reminders.left(c); t("answered on the page: nothing", W.notes.isEmpty())
  // the lock screen, when Android does not tell the app
  wipe(); W.alarms.clear(); plan(item("s", -1, due = now() + 30)); Thread.sleep(40); ring(); t("full while open", W.notes.values.single().title == "Title s"); var gi = g()!!.third.i; reborn(); W.alarms.clear(); send(null, gi); t("still open: looks again", W.notes.values.single().title == "Title s" && g()!!.third.i.getStringExtra("step") == "1")
  gi = g()!!.third.i; reborn(); W.alarms.clear(); W.locked = true; send(null, gi); t("locked: private, silent, no more looking", W.notes.values.single().title == "PRIVATE" && W.log.last().startsWith("silent") && g() == null)
  W.locked = false; reborn(); Reminders.resume(c); t("app opened: full, guarded again", W.notes.values.single().title == "Title s" && g() != null); send(null, Intent(c, ReminderReceiver::class.java).setAction("com.jpsums.himma.REM_GUARD").putExtra("step", "40")); t("after 10 minutes: private", W.notes.values.single().title == "PRIVATE")
  tap(k("s", -1), 0); W.alarms.clear(); send(null, gi); t("answered: guard stops", g() == null); Reminders.setOn(c, false); t("off: no alarm", W.alarms.isEmpty())
  // a "later" whose moment passed, and the page sends the plan without it
  wipe(); val lt = now() + 30; plan(item("lt", -9, due = lt)); Thread.sleep(40); plan(item("lt", -9)); t("late alarm: still rings", W.log.singleOrNull() == "RING ${k("lt", -9)} Title lt")
  println("phone: $ok ok, $bad failed")
}

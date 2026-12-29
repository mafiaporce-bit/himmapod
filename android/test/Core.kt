import com.jpsums.himma.*
import java.time.*
var ok = 0; var bad = 0
fun t(name: String, c: Boolean) { if (c) ok++ else { bad++; println("FAIL $name") } }
val DXB: ZoneId = ZoneId.of("Asia/Dubai"); val LON: ZoneId = ZoneId.of("Europe/London"); val MNL: ZoneId = ZoneId.of("Asia/Manila")
fun ms(d: String, h: String, z: ZoneId = DXB) = LocalDateTime.of(LocalDate.parse(d), LocalTime.parse(h)).atZone(z).toInstant().toEpochMilli()
const val D = "2027-01-10"
fun it(n: String, h: String, d: String = D, due: Long = 0) = RemItem("$n|$d", d, h, due)
fun plan(vararg i: RemItem, more: Boolean = false, until: String = "2027-01-20") = RemPlan(i.toList(), until, more, false)
fun start(p: RemPlan, h: String, z: ZoneId = DXB) = RemCore.replace(RemState(), p, ms(D, h, z), z).state
fun ids(s: RemStep) = s.show.map { it.id.substringBefore('|') }
fun main() {
    val C = RemCore
    // parsing
    t("bad date", C.item("a", "2027-02-30", "08:00", 0) == null); t("bad time", C.item("a", D, "25:00", 0) == null)
    t("short time", C.item("a", D, "8:00", 0) == null); t("blank id", C.item("", D, "08:00", 0) == null); t("good", C.item("a", D, "08:00", 5) == RemItem("a", D, "08:00", 5))
    // next moment
    var s = start(plan(it("a", "08:00"), it("b", "09:00"), it("c", "07:00")), "07:30")
    t("next 08:00", C.next(s, ms(D, "07:30"), DXB) == ms(D, "08:00"))
    // a past item added now does not ring
    t("past not rung", ids(C.tick(s, ms(D, "07:31"), DXB)).isEmpty()); t("past not in replace", ids(C.replace(RemState(), plan(it("c", "07:00")), ms(D, "07:10"), DXB)).isEmpty())
    // due, once
    var r = C.tick(s, ms(D, "08:00"), DXB); t("due", ids(r) == listOf("a")); t("once", ids(C.tick(r.state, ms(D, "08:00") + 5, DXB)).isEmpty()); t("then 09", C.next(r.state, ms(D, "08:00"), DXB) == ms(D, "09:00"))
    t("alarm a little early", C.tick(s, ms(D, "08:00") - 20, DXB).let { ids(it).isEmpty() && C.next(it.state, ms(D, "08:00") - 20, DXB) == ms(D, "08:00") })
    // 60 minutes
    t("60 late", ids(C.tick(s, ms(D, "09:00"), DXB)) == listOf("a", "b")); t("61 late", ids(C.tick(s, ms(D, "09:01"), DXB)) == listOf("b"))
    t("61 late never", ids(C.tick(C.tick(s, ms(D, "09:01"), DXB).state, ms(D, "09:02"), DXB)).isEmpty())
    // same minute
    val two = start(plan(it("x", "08:00"), it("y", "08:00")), "07:00"); t("two at once", ids(C.tick(two, ms(D, "08:00"), DXB)) == listOf("x", "y"))
    // old plan before the new one
    r = C.replace(s, plan(it("a", "08:00"), it("n", "08:01")), ms(D, "08:02"), DXB); t("old due first", ids(r) == listOf("a")); t("new past silent", ids(C.tick(r.state, ms(D, "08:03"), DXB)).isEmpty())
    t("old due gone", ids(C.replace(s, plan(it("b", "09:00")), ms(D, "08:02"), DXB)).isEmpty())
    t("old due moved", C.replace(s, plan(it("a", "10:00")), ms(D, "08:02"), DXB).let { ids(it).isEmpty() && C.next(it.state, ms(D, "08:02"), DXB) == ms(D, "10:00") })
    t("old due now later", ids(C.replace(s, plan(it("a", "08:00", due = ms(D, "08:10"))), ms(D, "08:02"), DXB)).isEmpty())
    // removed or moved after it was shown
    r = C.tick(s, ms(D, "08:00"), DXB)
    t("shown stays", C.replace(r.state, plan(it("a", "08:00")), ms(D, "08:05"), DXB).state.fired.keys == setOf("a|$D")); t("removed", C.replace(r.state, plan(), ms(D, "08:05"), DXB).state.fired.isEmpty())
    val mv = C.replace(r.state, plan(it("a", "08:30")), ms(D, "08:05"), DXB).state; t("moved away", mv.fired.isEmpty()); t("moved rings", ids(C.tick(mv, ms(D, "08:30"), DXB)) == listOf("a"))
    t("page later removes shown", C.replace(r.state, plan(it("a", "08:00", due = ms(D, "08:15"))), ms(D, "08:05"), DXB).state.let { it.fired.isEmpty() && C.next(it, ms(D, "08:05"), DXB) == ms(D, "08:15") })
    // answers
    val full = plan(it("a", "08:00"), it("b", "09:00"))
    var d = C.answer(r.state, "a|$D", D, "08:00", "done", ms(D, "08:03"))!!; t("done kept", d.answers.size == 1 && d.plan.items.none { it.id == "a|$D" })
    d = C.replace(d, full, ms(D, "08:04"), DXB).state; t("done survives plan", d.plan.items.map { it.id } == listOf("b|$D") && d.answers.size == 1 && d.fired.isEmpty())
    t("done twice ignored", C.answer(d, "a|$D", D, "08:00", "done", ms(D, "08:05")) == null)
    var l = C.answer(r.state, "a|$D", D, "08:00", "later", ms(D, "08:03"))!!; t("later next", C.next(l, ms(D, "08:03"), DXB) == ms(D, "08:13"))
    l = C.replace(l, full, ms(D, "08:04"), DXB).state; t("later survives plan", C.next(l, ms(D, "08:04"), DXB) == ms(D, "08:13") && l.answers.size == 1)
    val taken = l.copy(answers = emptyList()); t("later still right after take", C.next(taken, ms(D, "08:04"), DXB) == ms(D, "08:13"))
    val lr = C.tick(taken, ms(D, "08:13"), DXB); t("later rings once", ids(lr) == listOf("a") && ids(C.tick(lr.state, ms(D, "08:14"), DXB)).isEmpty())
    t("page drops due: not again", C.replace(lr.state, full, ms(D, "08:14"), DXB).let { ids(it).isEmpty() && it.state.fired.size == 1 && ids(C.tick(it.state, ms(D, "08:15"), DXB)).isEmpty() })
    val l2 = C.answer(lr.state, "a|$D", D, "08:00", "later", ms(D, "08:20"))!!; t("later again", ids(C.tick(l2, ms(D, "08:30"), DXB)) == listOf("a") && l2.answers.size == 1)
    t("later then done", C.answer(l2, "a|$D", D, "08:00", "done", ms(D, "08:21"))!!.answers.map { it.act } == listOf("done"))
    t("old button after a move", C.answer(mv, "a|$D", D, "08:00", "done", ms(D, "08:06")) == null)
    t("answer for a moved time does not count", C.replace(d, plan(it("a", "11:00")), ms(D, "08:06"), DXB).state.plan.items.size == 1)
    // clock
    s = start(plan(it("a", "08:00"), it("b", "12:00")), "07:00")
    val jump = C.tick(s, ms("2027-01-11", "07:00"), DXB); t("wrong clock: nothing", ids(jump).isEmpty())
    val back = C.tick(jump.state, ms(D, "07:05"), DXB); t("clock corrected: rings", ids(back).isEmpty() && C.next(back.state, ms(D, "07:05"), DXB) == ms(D, "08:00") && ids(C.tick(back.state, ms(D, "08:00"), DXB)) == listOf("a"))
    val shown = C.tick(s, ms(D, "08:00"), DXB).state; t("clock back: not twice", ids(C.tick(C.tick(shown, ms(D, "07:50"), DXB).state, ms(D, "08:00"), DXB)).isEmpty())
    // time zone: Dubai 08:00 = London 04:00, Manila 12:00
    val now = ms(D, "07:30"); val west = C.tick(s, now, LON); t("west", ids(west).isEmpty() && C.next(west.state, now, LON) == ms(D, "08:00", LON)); t("west rings", ids(C.tick(west.state, ms(D, "08:00", LON), LON)) == listOf("a"))
    t("west: shown not twice", ids(C.tick(C.tick(shown, ms(D, "08:01"), LON).state, ms(D, "08:00", LON), LON)).isEmpty())
    val e = start(plan(it("a", "08:00"), it("p", "11:00")), "07:30"); val e1 = C.tick(e, ms(D, "07:40"), DXB).state   // 07:40 in Dubai = 11:40 in Manila
    t("east: 40 min late shown, old not", ids(C.tick(e1, ms(D, "07:40") + 1000, MNL)) == listOf("p"))
    // summer time gap and overlap do not fail
    t("gap", C.moment(RemItem("g", "2027-03-28", "01:30"), LON) == ms("2027-03-28", "02:30", LON))
    // end of the plan
    val m = start(plan(it("a", "08:00"), more = true, until = D), "07:00"); val m1 = C.tick(m, ms(D, "08:00"), DXB)
    t("renew next", !m1.renew && C.next(m1.state, ms(D, "08:00"), DXB) == ms("2027-01-11", "10:00"))
    val m2 = C.tick(m1.state, ms("2027-01-11", "10:00"), DXB); t("renew once", m2.renew && !C.tick(m2.state, ms("2027-01-11", "10:01"), DXB).renew && C.next(m2.state, ms("2027-01-11", "10:01"), DXB) == null)
    val off = ms("2027-01-14", "15:00"); val m3 = C.tick(m1.state, off, DXB); t("renew after days off: next 10:00", !m3.renew && C.next(m3.state, off, DXB) == ms("2027-01-15", "10:00"))
    t("renew 50 min late", C.tick(m1.state, ms("2027-01-11", "10:50"), DXB).renew); t("no more: nothing", C.next(C.tick(s, ms(D, "12:00"), DXB).state, ms(D, "12:00"), DXB) == null)
    t("later waits before renew", C.next(C.answer(m2.state.copy(plan = m.plan), "a|$D", D, "08:00", "later", ms("2027-01-11", "10:05"))!!, ms("2027-01-11", "10:05"), DXB) == ms("2027-01-11", "10:15"))
    t("new plan, new note", C.replace(m2.state, plan(it("z", "08:00", "2027-01-12"), more = true, until = "2027-01-12"), ms("2027-01-11", "11:00"), DXB).state.let { C.tick(it, ms("2027-01-12", "08:00"), DXB).state.let { x -> C.next(x, ms("2027-01-12", "08:00"), DXB) == ms("2027-01-13", "10:00") } })
    t("empty plan, more", C.next(start(plan(more = true, until = D), "07:00"), ms(D, "07:00"), DXB) == ms("2027-01-11", "10:00")); t("no until", C.next(start(plan(more = true, until = ""), "07:00"), ms(D, "07:00"), DXB) == null)
    // 500 items: every one rings once, in order
    val many = (0 until 600).map { k -> val at = LocalDateTime.parse("${D}T08:00").plusMinutes(k * 37L); RemItem("m$k", at.toLocalDate().toString(), at.toLocalTime().toString().take(5)) }
    var x = start(RemPlan(many, "2027-02-10", false, false), "07:00"); t("500", x.plan.items.size == 500)
    val rung = mutableListOf<String>(); var at = ms(D, "07:00"); val t0 = System.nanoTime()
    while (true) { at = C.next(x, at, DXB) ?: break; val q = C.tick(x, at, DXB); x = q.state; rung += q.show.map { it.id } }
    t("500 once in order", rung == many.take(500).map { it.id }); println("500 rounds: ${(System.nanoTime() - t0) / 1000000} ms")
    println("core: $ok ok, $bad failed")
}

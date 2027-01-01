"""CPST on GitHub: shares all screen tests over many computers. Only test/*.py and made-up people. usage:
  cpst.py run <part> <parts> : runs its share, dark and light, WORKERS at a time, each in its own closed network. A test that fails is tried once more.
  cpst.py report <folder>    : one table of all parts (GitHub summary). Exit 1 when something failed two times.
  cpst.py only=<a,b> ...     : in the file test/cpst-only.txt, one name on each line = only these tests (for a quick check of what was changed)."""
import json, os, pathlib, shutil, subprocess, sys, threading, time
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'cpst-out'; WORKERS = int(os.environ.get('WORKERS', '2')); LEAF = os.environ.get('LEAFLET', '/tmp/leaf/package/dist')
# seconds a test took before, so the shares are equally long. A new test counts as 90.
SEC = dict(agent_motion_ui=45, ask_deepgram_ui=22, conversation_ui=29, people_parent_ui=295, people_autism_ui=79, people_intellectual_ui=90, people_mobility_ui=177, people_speech_ui=88, people_adhd_ui=112, people_emotional_ui=99, people_chronic_ui=108, people_reading_ui=141, people_deafblind_ui=86,
           personal_ask_ui=45, sign_reply_ui=50, people_ui=396, people_vision_ui=300, people_hearing_ui=115, handsfree_ui=330, voicefirst_ui=170, askfit_ui=150, more4_ui=110, sign_ui=60, trip_ui=90, atc_ui=400, does_ui=110, hear_ui=450, calls_ui=110, care_ui=110, stage_ui=110, everyday_ui=130, book_ui=100, weather_ui=70, turns_ui=330, listen_ui=380, ask_ui=264, phone_ui=245, offerhelp_ui=212, fs_ui=119, parking_ui=118, offers_ui=114, fixes_ui=113, style_ui=108, design_ui=106, learn_ui=102, review_pages_ui=102, magic_ui=164, review_data_ui=100, flow_ui=99, review_plan_ui=98,
           look_ui=74, review_voice_ui=72, openapps_ui=68, fixes2_ui=66, messages_ui=61, task_ui=61, natural_ui=55, connections_ui=52, talk_ui=50, proactive_ui=48, smoke=46, heart_ui=44, map_ui=43, easy_ui=41, family_ui=39, benefits_ui=34, mycard_ui=34, day_ui=30, parking_real_ui=28, android_ui=26, parking_admin_ui=26, tour_ui=25, mission_ui=24, portrait_ui=23, board_ui=21, safety_ui=15, scene_ui=15, feedback_ui=15, reviews_ui=40, voice_ui=14, agent_ui=9, more_ui=6, paper_ui=4)
ONCE = {'style_ui'}   # looks at both colours by itself

def names():
    only = ROOT / 'test' / 'cpst-only.txt'
    if only.exists(): return [x.strip() for x in only.read_text().split() if x.strip()]
    return sorted(p.stem for p in (ROOT / 'test').glob('*_ui.py')) + ['smoke']

def shares(n):
    jobs = [(t, l) for t in names() for l in ('dark', 'light') if not (t in ONCE and l == 'light')]; jobs.sort(key=lambda j: (-SEC.get(j[0], 90), j)); bins = [[0, []] for _ in range(n)]
    for j in jobs: b = min(bins, key=lambda b: b[0]); b[0] += SEC.get(j[0], 90) + 5; b[1].append(j)
    return [b[1] for b in bins]

NET = 'ip link set lo up; ip link add tst0 type dummy; ip addr add 10.9.9.2/24 dev tst0; ip link set tst0 up; ip route add default via 10.9.9.1; '   # no internet, but the browser believes it is online
def one(t, look, folder, log):
    args = {'map_ui': [look, LEAF], 'fixes2_ui': [look, LEAF], 'parking_real_ui': [look, LEAF], 'parking_ui': [look, f'/tmp/pk-{look}', LEAF], 'magic_ui': [f'/tmp/magic-{look}'], 'style_ui': []}.get(t, [look])
    cmd = NET + f'cd {folder}; exec {sys.executable} test/{t}.py {" ".join(args)}'; at = time.time()
    with open(log, 'w') as f:
        try: r = subprocess.run((['sudo', '-E', 'env', *(f'{k}={os.environ[k]}' for k in ('PATH', 'TZ', 'PLAYWRIGHT_BROWSERS_PATH') if k in os.environ)] if os.geteuid() else []) + ['unshare', '-n', 'sh', '-c', cmd], stdout=f, stderr=subprocess.STDOUT, timeout=1200).returncode
        except subprocess.TimeoutExpired: r = 124
    return r, round(time.time() - at)

def run(part, parts):
    OUT.mkdir(exist_ok=True); todo = shares(parts)[part - 1]; lock = threading.Lock(); done = []
    def work(n):
        while True:
            with lock:
                if not todo: return
                t, look = todo.pop(0)
            for go in (1, 2):
                d = pathlib.Path(f'/tmp/cp{n}'); subprocess.run((['sudo'] if os.geteuid() else []) + ['rm', '-rf', str(d)]); shutil.copytree(ROOT, d, ignore=shutil.ignore_patterns('.git', 'cpst-out', 'android'), symlinks=True)
                if (ROOT / 'android').exists(): (d / 'android').symlink_to(ROOT / 'android')
                if look == 'light': p = d / 'index.html'; p.write_text(p.read_text(encoding='utf8').replace("theme: 'auto', notify", "theme: 'light', notify"), encoding='utf8')
                log = OUT / f'{t}-{look}-{go}.txt'; r, s = one(t, look, d, log); x = log.read_text(errors='replace').strip().splitlines(); print(f'{"ok  " if not r else "FAIL"} {t} {look} try {go} {s}s | {(x or [""])[-1][:200]}', flush=True)
                if not r: break
                print('\n'.join('     | ' + l[:300] for l in x[-25:]), flush=True)
            with lock: done.append(dict(t=t, look=look, ok=not r, tries=go, s=s, last=(x or [''])[-1][:300]))
    ts = [threading.Thread(target=work, args=(i,)) for i in range(WORKERS)]; [t.start() for t in ts]; [t.join() for t in ts]
    (OUT / f'part-{part}.json').write_text(json.dumps(done))

def report(folder):
    rows = [r for f in pathlib.Path(folder).rglob('part-*.json') for r in json.loads(f.read_text())]; want = {j for b in shares(1) for j in b}; have = {(r['t'], r['look']) for r in rows}; bad = [r for r in rows if not r['ok']]; miss = sorted(want - have); twice = [r for r in rows if r['ok'] and r['tries'] > 1]
    good = not bad and not miss; out = [f'# {"CPST passed" if good else "CPST: not passed yet"}', f'{len(rows) - len(bad)} of {len(want)} screen tests passed. {len(twice)} of them only at the second try.', '']
    if bad or miss: out += ['## Not passed', ''] + [f'- **{r["t"]}** ({r["look"]}): `{r["last"][:240].replace("`", chr(39))}`' for r in bad] + [f'- **{t}** ({l}): did not run' for t, l in miss] + ['']
    if twice: out += ['## Passed at the second try', ''] + [f'- {r["t"]} ({r["look"]})' for r in twice] + ['']
    out += ['## The slowest', ''] + [f'- {r["t"]} ({r["look"]}): {r["s"]} s' for r in sorted(rows, key=lambda r: -r['s'])[:8]]; x = '\n'.join(out); print(x)
    if os.environ.get('GITHUB_STEP_SUMMARY'): open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write(x + '\n')
    sys.exit(0 if good else 1)

if __name__ == '__main__': run(int(sys.argv[2]), int(sys.argv[3])) if sys.argv[1] == 'run' else report(sys.argv[2])

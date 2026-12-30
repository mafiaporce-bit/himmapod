"""The storyteller voices of the showcase film (not used by the app). Runs only on GitHub, after record.py.
film/*.json: { group: { voices: [...], lines: { name: text } } }. Output: en/film/<voice>-<name>.flac"""
import json, os, pathlib, sys, time, urllib.error, urllib.request
HERE = pathlib.Path(__file__).parent; OUT = HERE.parent / 'en' / 'film'; OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get('DEEPGRAM_URL', 'https://api.deepgram.com'); KEY = os.environ.get('DEEPGRAM_API_KEY', '').strip(); bad = []; n = 0
for f in sorted(HERE.glob('*.json')):
    for g in json.loads(f.read_text(encoding='utf8')).values():
        for v in g['voices']:
            for name, text in g['lines'].items():
                to = OUT / f'{v}-{name}.flac'
                if to.exists(): continue
                url = f'{BASE}/v{2 if v.startswith("flux") else 1}/speak?model={v}&encoding=flac&sample_rate=48000&speed={g.get("speed", 0.92)}&mip_opt_out=true'
                for attempt in range(3):
                    try:
                        r = urllib.request.Request(url, data=json.dumps({'text': text}).encode(), headers={'Authorization': 'Token ' + KEY, 'Content-Type': 'application/json'})
                        a = urllib.request.urlopen(r, timeout=60).read()
                        if len(a) < 3000: raise ValueError('too short')
                        to.write_bytes(a); n += len(text); print(v, name, len(a)); break
                    except urllib.error.HTTPError as e:
                        why = e.read()[:300].decode('utf8', 'replace').replace(KEY, '***')
                        if e.code in (400, 401, 402, 403, 404) or attempt == 2: bad.append(f'{v} {name}: {e.code} {why}'); break
                    except Exception as e:
                        if attempt == 2: bad.append(f'{v} {name}: {type(e).__name__}')
                    time.sleep(2 * attempt + 1)
print('film:', n, 'letters'); print('\n'.join(bad))

#!/bin/bash
# usage: check.sh <repo>   compiles the Kotlin of the app against the Android 14 types (not a real build)
S=$1/android/app/src/main; T=$(mktemp -d)
python3 - "$S" > $T/R.kt <<'P'
import sys,pathlib,re
r={}
for d in (pathlib.Path(sys.argv[1])/'res').iterdir():
    k=d.name.split('-')[0]
    if k=='values':
        for f in d.glob('*.xml'):
            for t,n in re.findall(r'<(string|color|style|bool|integer|dimen)[^>]* name="([^"]+)"',f.read_text()): r.setdefault(t,set()).add(n.replace('.','_'))
    else:
        for f in d.iterdir(): r.setdefault(k,set()).add(f.stem)
print('package com.jpsums.himma\nobject R {'); n=1
for k,v in r.items():
    print(f' object {k} {{'); 
    for x in sorted(v): print(f'  const val {x} = {n}'); n+=1
    print(' }')
print('}')
P
JAVA_TOOL_OPTIONS= /tmp/kt/kotlinc/bin/kotlinc -nowarn -no-reflect -jvm-target 17 -cp /tmp/kt/dl/android.jar -d $T/out.jar $T/R.kt /tmp/kt/stubs/*.kt $S/java/com/jpsums/himma/*.kt 2>&1 | grep -v "^warning\|JAVA_TOOL" ; [ -f $T/out.jar ] && echo "KOTLIN OK $T/out.jar" || echo "KOTLIN FAILED"

#!/bin/bash
# usage: run.sh core|phone
cd /tmp/kt/test; R=/home/claude/voice/android/app/src/main/java/com/jpsums/himma/Reminders.kt; K=/tmp/kt/kotlinc
if [ "$1" = core ]; then
  J=$(/tmp/kt/check.sh /home/claude/voice | sed -n 's/^KOTLIN OK //p'); [ -n "$J" ] || { echo "app does not compile"; exit 1; }
  $K/bin/kotlinc -nowarn -cp $J -d core.jar Core.kt 2>&1 | grep -v JAVA_OPT; java -cp core.jar:$J:$K/lib/kotlin-stdlib.jar CoreKt
else
  $K/bin/kotlinc -nowarn -no-reflect -d phone.jar fake/*.kt Phone.kt $R 2>&1 | grep -v JAVA_OPT; java -cp phone.jar:$K/lib/kotlin-stdlib.jar PhoneKt
fi

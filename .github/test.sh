#!/bin/bash
# Installs the real signed app and walks through it.
P=io.github.bdoggzz.study; O=/tmp/out; mkdir -p $O; fail=0
say() { echo "$1" | tee -a $O/log.txt; }
has() { adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml | tee $O/last.xml | grep -q "$1"; }
want() { for i in 1 2 3 4 5 6; do if has "$2"; then say "PASS $1"; return; fi; sleep 2; done; say "FAIL $1"; fail=1; }
tap() { has "$1"; b=$(tr '>' '\n' < $O/last.xml | grep -m1 "$1" | grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | grep -oE '[0-9]+' | xargs); set -- $b; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); }
shot() { adb exec-out screencap -p > $O/$1.png; }
# the emulator's own launcher sometimes stops responding and its pop up covers the app; our own hangs are still caught below
adb shell settings put global hide_error_dialogs 1
sleep 15; for i in 1 2 3; do has "responding" || break; say "NOTE closed a launcher pop up"; tap 'text="Close app"'; sleep 4; done
adb install -r /tmp/study-daily.apk; adb shell pm grant $P android.permission.POST_NOTIFICATIONS; adb root >/dev/null 2>&1; sleep 4; adb wait-for-device
adb shell am start -W -n $P/.Main | tee $O/start.txt; sleep 7; shot 1-welcome; want welcome "Pick a deck"; tap "Pick a deck"; sleep 2; shot 2-library; tap 'text="Add"'; sleep 2; tap 'text="Close"'; sleep 2; shot 3-today; want today "cards ready"
tap "Review now"; sleep 2; want review "Show answer"; tap 'text="Show answer"'; sleep 2; shot 4-answer; want grades "Again"; adb shell input keyevent BACK; sleep 2; want back-works "Coming up"
tap 'text="Focus"'; sleep 2; shot 5-focus; adb shell input swipe 500 1500 500 700 300; sleep 1; tap '15 min'; sleep 1; tap 'Start 15 minutes'; sleep 3; shot 6-timer; want timer "Finish early"
adb shell settings put global auto_time 0; adb shell input keyevent HOME; sleep 2; S=$(adb shell date +%s | tr -d '\r'); adb shell "date @$((S+895))"; for i in $(seq 1 12); do sleep 7; adb shell dumpsys notification --noredact | grep -q "Focus time is up" && break; done; say "NOTE notification seen after about $((i*7)) seconds"; adb shell dumpsys notification --noredact | grep -q "Focus time is up" && say "PASS timer-rings-in-background" || { say "FAIL timer-rings-in-background"; fail=1; }
adb shell am start -W -n $P/.Main; sleep 4; shot 7-finished; want minutes-saved "minutes of"
adb shell am force-stop $P; adb shell am start -W -n $P/.Main; sleep 9; tap 'text="Plan"'; sleep 3; has "What do I need" || { tap 'text="Plan"'; sleep 3; }; shot 8-plan; want plan "What do I need on the final"
tap 'text="Today"'; sleep 2; for i in 1 2 3; do adb shell input swipe 500 1700 500 500 300; sleep 1; done; shot 9-more; tap 'Classes and grades'; sleep 2; want classes "Add your classes"; adb shell input keyevent BACK; sleep 2
adb logcat -d -t 4000 | grep -E "FATAL|chromium" | tail -40 > $O/logcat.txt; adb logcat -d | grep -A2 "FATAL EXCEPTION" | grep -q "Process: $P" && { say "FAIL crash"; fail=1; }
adb logcat -d -b system,main,crash | grep -q "ANR in $P" && { say "FAIL app-stopped-responding"; fail=1; }
exit $fail

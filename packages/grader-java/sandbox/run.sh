#!/usr/bin/env bash
# Exécute une correction Java dans la sandbox. Lancé avec sudo par le serveur : run.sh <id> <délai en ms>.
# Les fichiers sont dans /vercel/java-runs/<id>/src ; les secrets arrivent sur l'entrée standard, jamais sur le disque.
# Sortie : ce que la JVM a écrit (4 Mo au plus), puis une ligne « @@LUEXIT <code> <délai dépassé 0|1> ».
set -u
ID=$1
MS=$2
[[ "$ID" =~ ^[0-9a-f-]{36}$ && "$MS" =~ ^[0-9]{1,6}$ ]] || exit 64
WORK=/vercel/java-runs/$ID
OUT=$(mktemp /root/lu-java-XXXXXX)
[ -d "$WORK/src" ] && [ ! -L "$WORK" ] || exit 65
chown -R lujava:lujava "$WORK"
chmod 700 "$WORK"
cd "$WORK" || exit 66
START=$(date +%s%N)
# Délai : SIGKILL à la JVM. Fichier de sortie plafonné à 4 Mo (au-delà, la JVM est arrêtée), 256 tâches au plus
# (les fils de la JVM comptent), aucun nouveau privilège.
timeout -s KILL "$(awk "BEGIN { printf \"%.3f\", $MS / 1000 }")" \
  prlimit --fsize=4194304 --nproc=256 --core=0 -- \
  setpriv --reuid=lujava --regid=lujava --clear-groups --no-new-privs --inh-caps=-all -- \
  env -i PATH=/usr/bin:/bin HOME=/nonexistent \
  /usr/lib/jvm/java-21-openjdk-amd64/bin/java -Xmx256m -Xss8m -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:-UsePerfData \
  -Dfile.encoding=UTF-8 -cp /opt/level-up-java/junit.jar:/opt/level-up-java/runner LevelUpRunner "$WORK/src" "$WORK/out" \
  > "$OUT" 2>/dev/null
CODE=$?
ELAPSED=$(( ($(date +%s%N) - START) / 1000000 ))
# Les processus que le code de l'apprenant aurait lancés ne survivent pas à la correction.
pkill -KILL -u lujava 2>/dev/null
cat "$OUT"
rm -f "$OUT"
rm -rf "$WORK"
# 124 ou 137 : tuée par `timeout`, ou par un autre SIGKILL ; la durée tranche.
TIMED_OUT=0
if [ "$CODE" -ge 124 ] && [ "$ELAPSED" -ge "$MS" ]; then TIMED_OUT=1; fi
printf '\n@@LUEXIT %s %s\n' "$CODE" "$TIMED_OUT"

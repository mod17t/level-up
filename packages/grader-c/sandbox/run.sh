#!/usr/bin/env bash
# Exécute une correction C dans la sandbox. Lancé avec sudo par le serveur : run.sh <id> <délai en ms> <options>.
# Les fichiers sont dans /vercel/c-runs/<id>/src. Sortie : les enregistrements du lanceur, en base64.
set -u
ID=$1
MS=$2
OPTIONS=$3
[[ "$ID" =~ ^[0-9a-f-]{36}$ && "$MS" =~ ^[0-9]{1,6}$ && "$OPTIONS" =~ ^[mfpx]{1,4}$ ]] || exit 64
WORK=/vercel/c-runs/$ID
[ -d "$WORK/src" ] && [ ! -L "$WORK" ] || exit 65
mkdir "$WORK/bin" "$WORK/tmp" "$WORK/exec" "$WORK/rapports"
chown -R luc:luc "$WORK"
chmod 700 "$WORK"
OUT=$(mktemp /root/lu-c-XXXXXX)
env -i PATH=/usr/bin:/bin /opt/level-up-c/lanceur "$WORK" "$MS" "$OPTIONS" "$(id -u luc)" > "$OUT" 2>/dev/null
# Les processus que le code de l'apprenant aurait lancés ne survivent pas à la correction.
pkill -KILL -u luc 2>/dev/null
base64 "$OUT"
rm -f "$OUT"
rm -rf "$WORK"

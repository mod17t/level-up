#!/usr/bin/env bash
# Prépare une sandbox Vercel avec MySQL 5.7.44 et 8.4.x, puis elle est figée en instantané.
# À exécuter dans une sandbox créée avec le réseau ouvert (le réseau est coupé ensuite).
# Mesuré le 1er décembre 2026 : téléchargements 8 s, initialisation 3 s par moteur.
set -euo pipefail
MYSQL84_VERSION="${MYSQL84_VERSION:-8.4.7}"
ROOT=/vercel/mysql

sudo apt-get update -qq
sudo apt-get install -y -qq libaio1t64 libnuma1 libncurses6 xz-utils
# MySQL 5.7 cherche libaio.so.1 ; Ubuntu récent ne fournit que libaio.so.1t64.
[ -e /usr/lib/x86_64-linux-gnu/libaio.so.1 ] || sudo ln -s /usr/lib/x86_64-linux-gnu/libaio.so.1t64 /usr/lib/x86_64-linux-gnu/libaio.so.1
sudo apt-get clean

mkdir -p "$ROOT"/{d57,d84,run} && cd "$ROOT"
# Le code Java de l'apprenant tourne sous un autre utilisateur : il ne doit lire ni les données ni les sockets MySQL,
# ni les fichiers des corrections SQL (/vercel/run).
chmod 700 "$ROOT"
install -d -m 700 /vercel/run
curl -fsSL -o m84.tar.xz "https://cdn.mysql.com/Downloads/MySQL-8.4/mysql-${MYSQL84_VERSION}-linux-glibc2.28-x86_64-minimal.tar.xz"
curl -fsSL -o m57.tar.gz "https://cdn.mysql.com/archives/mysql-5.7/mysql-5.7.44-linux-glibc2.12-x86_64.tar.gz"
# Pour 5.7, on ne garde que le serveur et ses fichiers de langue : le client de 8.4 sert pour les deux.
tar xzf m57.tar.gz --wildcards 'mysql-5.7.44-linux-glibc2.12-x86_64/bin/mysqld' 'mysql-5.7.44-linux-glibc2.12-x86_64/share/*'
mv mysql-5.7.44-linux-glibc2.12-x86_64 m57
tar xJf m84.tar.xz && mv "mysql-${MYSQL84_VERSION}-linux-glibc2.28-x86_64-minimal" m84
rm -f m57.tar.gz m84.tar.xz

m57/bin/mysqld --no-defaults --initialize-insecure --basedir="$ROOT/m57" --datadir="$ROOT/d57"
m84/bin/mysqld --no-defaults --initialize-insecure --basedir="$ROOT/m84" --datadir="$ROOT/d84"
install -m 755 /dev/stdin "$ROOT/start.sh" <<'START'
#!/bin/bash
# start.sh <57|84> : démarre un moteur sur une socket locale, sans réseau.
V=$1; B=/vercel/mysql/m$V; D=/vercel/mysql/d$V; S=/vercel/mysql/run/$V.sock
nohup "$B/bin/mysqld" --no-defaults --basedir="$B" --datadir="$D" --socket="$S" --port=0 --skip-networking \
  --pid-file=/vercel/mysql/run/$V.pid --innodb-buffer-pool-size=64M --performance-schema=OFF \
  --skip-log-bin --max-connections=10 \
  --secure-file-priv=NULL --local-infile=0 --max-execution-time=10000 > /vercel/mysql/run/$V.log 2>&1 &
# Durcissement : aucun import/export de fichiers (INTO OUTFILE, LOAD_FILE, LOAD DATA) même pour root,
# et un plafond global de 10 s par SELECT en filet de sécurité (le script de correction fixe 3 s).
for i in $(seq 1 200); do [ -S "$S" ] && break; sleep 0.05; done
START
echo "Prêt : créer l'instantané, puis lancer les sandboxes depuis celui-ci avec networkPolicy deny-all."

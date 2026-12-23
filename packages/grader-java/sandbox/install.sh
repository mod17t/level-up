#!/usr/bin/env bash
# Installe le correcteur Java dans une sandbox Vercel (Ubuntu), avant qu'elle soit figée en instantané.
# Usage : install.sh <dossier> où le dossier contient junit.jar, junit.jar.sha256, LevelUpRunner.java et run.sh.
# Mesuré le 8 décembre 2026 : JDK 21 installé en 9 s (286 Mo).
set -euo pipefail
SRC=$1
DEST=/opt/level-up-java
sudo apt-get update -qq
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends openjdk-21-jdk-headless
sudo apt-get clean
echo "$(cat "$SRC/junit.jar.sha256")  $SRC/junit.jar" | sha256sum -c --quiet
# Utilisateur sans droits qui exécute le code de l'apprenant : il ne peut lire ni les processus de la sandbox,
# ni les dossiers de MySQL, ni les fichiers des autres corrections.
id lujava >/dev/null 2>&1 || sudo useradd --system --no-create-home --home-dir /nonexistent --shell /usr/sbin/nologin lujava
sudo mkdir -p "$DEST/runner" /vercel/java-runs
sudo install -m 644 "$SRC/junit.jar" "$DEST/junit.jar"
sudo install -m 755 "$SRC/run.sh" "$DEST/run.sh"
sudo /usr/lib/jvm/java-21-openjdk-amd64/bin/javac --release 21 -encoding UTF-8 -d "$DEST/runner" -cp "$DEST/junit.jar" "$SRC/LevelUpRunner.java"
sudo chmod -R a+rX "$DEST"
# Dossiers de travail : écrits par l'utilisateur de la sandbox, jamais listables par lujava.
sudo chown "$(id -u):$(id -g)" /vercel/java-runs && chmod 711 /vercel/java-runs
# Les fichiers d'installation ne restent pas dans l'instantané.
rm -rf "$SRC"
echo "Correcteur Java installé."

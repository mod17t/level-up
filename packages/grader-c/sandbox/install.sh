#!/usr/bin/env bash
# Installe le correcteur C dans une sandbox Vercel (Ubuntu x86-64), avant qu'elle soit figée en instantané.
# Usage : install.sh <dossier> où le dossier contient lanceur.c, run.sh, epreuve.c et epreuve.h.
set -euo pipefail
SRC=$1
DEST=/opt/level-up-c
sudo apt-get update -qq
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends gcc libc6-dev
sudo apt-get clean
# Utilisateur sans droits qui compile et exécute le code de l'apprenant : ni les dossiers de MySQL, ni ceux des autres
# corrections ne lui sont lisibles.
id luc >/dev/null 2>&1 || sudo useradd --system --no-create-home --home-dir /nonexistent --shell /usr/sbin/nologin luc
sudo mkdir -p "$DEST" /vercel/c-runs
sudo gcc -std=gnu17 -O2 -o "$DEST/lanceur" "$SRC/lanceur.c"
sudo install -m 755 "$SRC/run.sh" "$DEST/run.sh"
sudo chmod 755 "$DEST" "$DEST/lanceur"
# Dossiers de travail : écrits par l'utilisateur de la sandbox, jamais listables par luc.
sudo chown "$(id -u):$(id -g)" /vercel/c-runs && chmod 711 /vercel/c-runs
# Une vraie correction, par le même chemin que celles de l'apprenant : l'instantané n'est pas créé si la compilation, les
# droits, les contrôles de mémoire ou la recherche des fuites ne marchent pas sur cette machine.
ID=00000000-0000-0000-0000-000000000000
ESSAI=/vercel/c-runs/$ID/src
mkdir -p "$ESSAI/tests"
cp "$SRC/epreuve.c" "$SRC/epreuve.h" "$ESSAI/"
printf '#include <stdlib.h>\nint un(void) { return 1; }\nchar *bloc(void) { return calloc(3, 1); }\n' > "$ESSAI/essai.c"
cat > "$ESSAI/tests/essai_test.c" <<'FIN'
#include <stdlib.h>
#include "epreuve.h"
int un(void);
char *bloc(void);
TEST(juste, "juste") { EGAL(1, un(), "essai-juste"); }
TEST(faux, "faux") { EGAL(2, un(), "essai-faux"); }
TEST(hors, "hors") { char *b = bloc(); int i = 3 * un(); EGAL(0, b[i], "essai-hors"); free(b); }
TEST(fuite, "fuite") { VRAI(bloc() != NULL, "essai-fuite"); }
FIN
RAPPORT=$(sudo "$DEST/run.sh" "$ID" 10000 mf | base64 -d | tr -d '\0')
for attendu in '^ok$' essai-faux heap-buffer-overflow LeakSanitizer '^fin 0$'; do
  grep -q -- "$attendu" <<< "$RAPPORT" || {
    echo "Correction d'essai : « $attendu » absent du rapport." >&2
    head -c 1500 <<< "$RAPPORT" >&2
    exit 1
  }
done
rm -rf "$SRC"
echo "Correcteur C installé."

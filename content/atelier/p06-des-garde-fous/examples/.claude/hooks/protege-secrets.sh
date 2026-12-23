#!/usr/bin/env bash
# Refuse toute action qui touche un fichier .env (lecture, écriture ou commande).
set -euo pipefail

event=$(cat)
target=$(echo "$event" | jq -r '.tool_input.file_path // .tool_input.path // .tool_input.command // ""')

if [[ "$target" =~ (^|[^A-Za-z0-9])\.env ]]; then
  echo "Accès refusé : les fichiers .env contiennent des secrets. Demande la valeur à l'utilisateur si besoin." >&2
  exit 2
fi
exit 0

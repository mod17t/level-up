#!/usr/bin/env bash
# Veille quotidienne : collecte sans IA, puis résumé par Claude.
set -euo pipefail

today=$(date +%F)
mkdir -p resumes
items=$(php collecte.php --depuis=hier)
if [ -z "$items" ]; then
  echo "Aucune nouveauté collectée" >&2
  exit 1
fi

echo "$items" \
  | claude -p "Voici les nouveautés du jour, une par ligne. Garde les 5 plus importantes et résume chacune en une phrase, en français." \
      --output-format json --allowedTools "" \
  | jq -r '.result' > "resumes/$today.md"

echo "Résumé écrit dans resumes/$today.md"

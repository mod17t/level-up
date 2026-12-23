## Le projet

Une consigne dans `CLAUDE.md` (« ne lis jamais `.env` ») est **suivie la plupart du temps**. Un hook est suivi
**toujours** : c'est du code, exécuté par Claude Code lui-même, pas par le modèle. Tu vas écrire deux garde-fous
pour tous tes projets.

## Comment marche un hook

1. Tu déclares dans `settings.json` : sur tel **événement** (`PreToolUse` avant un outil, `PostToolUse` après),
   pour tels **outils** (le `matcher`, une expression régulière comme `Edit|Write`), lance telle commande.
2. Claude Code envoie l'événement à ta commande en **JSON sur l'entrée standard** : `tool_name`, `tool_input`
   (le chemin, la commande…).
3. Ta commande répond par son **code de sortie** : 0, tout va bien ; **2, action bloquée**, et ce que tu écris sur
   la sortie d'erreur est montré à Claude pour qu'il comprenne.

## Étapes

1. Écris `.claude/hooks/protege-secrets.sh` : lis l'événement, extrais le chemin ou la commande avec `jq`, et
   sors avec le code 2 si `.env` y apparaît.
2. **Teste-le à la main** avec un événement simulé (voir la checklist) avant de le brancher.
3. Déclare-le en `PreToolUse` pour `Read` et `Bash` (au minimum).
4. Ajoute un hook `PostToolUse` pour `Edit|Write` qui relance tes tests.
5. Colle tes fichiers ci-dessous : le vérificateur simule des événements et te dit quels hooks se déclenchent.

## Défi : trouve ce que l'IA a raté

Demande à Claude d'écrire le hook pour toi, puis cherche la faille : `cat ./.env`, `head .env`, `less
config/.env.local`, une variable `f=.env; cat $f`… Un garde-fou se teste comme une serrure : en essayant d'entrer.

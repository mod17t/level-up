## Le projet

Claude Code lit des fichiers au démarrage de chaque session. Bien remplis, ils lui évitent de redécouvrir ton
projet à chaque fois ; trop remplis, ils mangent le contexte à chaque message. Tu vas régler **ton** Claude.

## Les fichiers

| Fichier | Portée | Pour quoi |
|---|---|---|
| `~/.claude/CLAUDE.md` | Tous tes projets | Tes préférences : langue, niveau d'explication, habitudes |
| `CLAUDE.md` (racine du projet) | Ce projet, partagé | Commandes, architecture, conventions |
| `CLAUDE.local.md` | Ce projet, pour toi seul | Tes notes perso (pas commité) |
| `.claude/settings.json` | Ce projet, partagé | Permissions, hooks, variables d'environnement |
| `.claude/settings.local.json` | Ce projet, pour toi seul | Tes réglages perso (pas commité) |

## Étapes

1. Lance `/init` dans ton jeu : Claude écrit un `CLAUDE.md`. Relis-le et **coupe** : garde les commandes exactes
   (lancer, tester), l'architecture en trois lignes, tes conventions. Moins de 200 lignes, idéalement beaucoup
   moins.
2. Écris `.claude/settings.json` avec des **permissions** : autorise ce qui est sûr et fréquent, refuse ce qui ne
   doit jamais arriver. La règle `deny` l'emporte toujours sur `allow`.
3. Colle tes deux fichiers ci-dessous : le vérificateur simule des appels d'outils (lire `.env`, pousser en
   force…) et te dit ce que tes règles décideraient.
4. Essaie le style de sortie **Learning** : Claude explique ses choix et te laisse des `TODO(human)` à coder.

## Syntaxe des règles

- `Read(./.env)` : un fichier précis ; `Read(./**/.env*)` : tous les `.env…` à toute profondeur.
- `Bash(git status)` : une commande exacte ; `Bash(npm run test:*)` : toutes les commandes qui commencent ainsi.
- `Edit` couvre aussi l'écriture de nouveaux fichiers.

## Défi : trouve ce que l'IA a raté

Le `CLAUDE.md` généré par `/init` contient-il une commande fausse, une architecture inventée ou une consigne
vague (« écris du code propre ») ? Tout ce qui est faux là-dedans sera répété à chaque session.

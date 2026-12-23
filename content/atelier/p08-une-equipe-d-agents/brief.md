## Le projet

Une app pour toi (suivre tes séances de sport, ton budget, ta pile de jeux à finir) et une petite **équipe** pour
la construire. Chaque sous-agent a **son propre contexte** : il ne voit que sa mission, pas les 200 messages de la
session principale. C'est ce qui le rend utile comme **regard neuf**.

## Étapes

1. Crée un relecteur avec `/agents` ou à la main dans `.claude/agents/relecteur.md` : un en-tête (`name`,
   `description`, `tools`) puis sa consigne (son rôle, sa méthode, le format de son rapport).
2. Donne-lui **le minimum** : `Read, Grep, Glob`. Un relecteur qui peut écrire finit par corriger au lieu de
   signaler, et tu ne vois plus ce qui n'allait pas.
3. Ajoute un testeur (il écrit et lance des tests) et un rédacteur de documentation.
4. Lance deux sous-agents en parallèle sur des tâches indépendantes, puis compare le temps et le résultat.
5. Pour deux fonctionnalités en même temps, crée deux **worktrees** Git (`git worktree add`) et une session dans
   chacun : elles ne se marchent pas dessus.

## Défi : trouve ce que l'IA a raté

Donne au relecteur un fichier où tu as glissé trois erreurs (une faille, une boucle inutile, un nom trompeur).
Combien en trouve-t-il ? Améliore sa consigne, recommence.

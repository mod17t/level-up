## Le projet

Un **veilleur** : chaque matin, il va chercher les nouveautés d'un sujet (sorties de jeux, nouveautés de l'IA,
prix d'un objet que tu guettes) et t'écrit un résumé de cinq lignes.

## Le principe : du code autour du modèle

Tout ce qui peut être fait par du code **doit** l'être : télécharger les pages ou les flux RSS, extraire les
titres, retirer ce que tu as déjà vu, écrire le fichier. Le modèle n'intervient qu'au moment où il faut **juger** :
qu'est-ce qui est important, comment le dire en cinq lignes. Un script déterministe est testable, prévisible et
gratuit ; un appel au modèle ne l'est pas.

## Étapes

1. Écris la collecte en Bash, PHP ou Python, **sans IA** : une liste de sources, un fichier des éléments déjà vus.
2. Appelle Claude en mode non interactif : `claude -p "…" --output-format json`. La réponse sort sur la sortie
   standard ; lis le champ `result` avec `jq`.
3. Limite ce que Claude peut faire : `--allowedTools` avec le strict nécessaire (souvent rien : tu lui donnes le
   texte à résumer).
4. Gère les erreurs : `set -euo pipefail`, un code de sortie non nul si rien n'a pu être collecté.
5. Planifie : `cron`, une tâche planifiée, ou `/loop` dans une session ouverte.

## Défi : trouve ce que l'IA a raté

Pendant une semaine, compare chaque résumé à ses sources. Le modèle a-t-il inventé un détail, exagéré une
nouvelle, oublié la plus importante ? Note-le : c'est ce qui décide de ce que tu peux automatiser sans relire.

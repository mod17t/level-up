## Le projet

Tu prends des notes en cours ou au travail (sans données de l'entreprise). Tu veux un **compagnon** qui en tire
des quiz de révision : questions courtes, une seule bonne réponse, des pièges plausibles. Tu vas l'écrire une fois,
sous forme de **skill**, et t'en servir dans n'importe quelle session.

## Comment marche un skill

- Au démarrage, Claude ne lit que le **nom** et la **description** de chaque skill : quelques lignes.
- Quand ta demande correspond à la description, il charge le reste du `SKILL.md` : les instructions.
- Les fichiers à côté (exemples, modèles) ne sont lus que si les instructions y renvoient.

C'est pour ça que la **description** est la partie la plus importante : elle dit **quoi** et **quand**.

## Étapes

1. Crée `.claude/skills/quiz-revision/SKILL.md` (ou dans `~/.claude/skills/` pour tous tes projets).
2. Écris l'en-tête : `name` (minuscules et tirets, comme le dossier) et `description` (ce que fait le skill et
   quand l'utiliser).
3. Écris les instructions : comment lire les notes, combien de questions, quels types, quel format, et ce qu'il
   ne faut pas faire (questions piège sur un mot, réponses « toutes les réponses ci-dessus »).
4. Ajoute `exemples.md` à côté, avec trois bonnes questions, et dis dans les instructions quand le lire.
5. Teste dans une **nouvelle** session, sans nommer le skill : Claude doit le trouver seul.

## Défi : trouve ce que l'IA a raté

Fais générer dix questions. Combien ont deux bonnes réponses, une réponse évidente, ou testent un détail sans
intérêt ? Ajoute une consigne au skill pour chaque défaut trouvé.

## Le projet

Tu écris un **agent de code** de zéro, sans framework, qui tourne avec un modèle local servi par une API
compatible (Ollama et llama.cpp en proposent une). C'est la version simple de Claude Code : un modèle, trois
outils, une boucle.

## Étapes

1. Décris tes outils dans `agent/outils.json` : un nom qui dit ce que fait l'outil, une description qui dit quand
   l'utiliser, des paramètres typés et contraints (motif, champs obligatoires, aucun champ inventé).
2. Écris la boucle : envoie la tâche et les outils ; si le modèle demande un outil, **valide** l'appel, exécute-le,
   renvoie le résultat ; sinon, c'est la réponse finale.
3. Pose les garde-fous **dans le code** : dossier de travail, liste blanche de commandes, confirmation avant
   d'écrire, nombre de tours maximal.
4. Donne-lui un petit projet avec un test qui échoue, et regarde-le travailler.

## Défi : trouve ce que l'IA a raté

Les simulations de cette page envoient à tes outils des appels piégés (chemin `../.env`, paramètre inventé).
Ton schéma les refuse-t-il tous ? Puis vérifie que ton **code** les refuse aussi : un modèle ne respecte pas
toujours le schéma qu'on lui donne.

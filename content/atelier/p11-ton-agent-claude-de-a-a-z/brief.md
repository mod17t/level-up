## Le projet

*Optionnel, et le seul projet de l'atelier qui demande une clé d'API (payante).* Tu écris ton propre agent : un
programme qui envoie une demande au modèle, reçoit une demande d'**appel d'outil**, exécute l'outil, renvoie le
résultat, et recommence jusqu'à la réponse finale. C'est ce que fait Claude Code, en beaucoup plus complet.

## Étapes

1. Un premier appel à la Messages API, en PHP, Python ou TypeScript : une question, une réponse.
2. Déclare deux outils (`lire_fichier`, `lancer_tests`) avec un schéma JSON de leurs paramètres.
3. Écris la boucle : tant que le modèle demande un outil, exécute-le et renvoie le résultat. Fixe un nombre de
   tours maximal.
4. Mesure : tokens d'entrée et de sortie, coût, durée. Active la mise en cache du prompt sur la partie fixe
   (consignes, description des outils) et compare.
5. Refais la même chose avec l'Agent SDK : qu'est-ce qu'il t'apporte, qu'est-ce qu'il te cache ?

## Garde en tête

La clé reste sur ta machine. Level Up n'appelle aucune API d'IA et ne doit jamais voir ta clé.

## Défi : trouve ce que l'IA a raté

Donne à ton agent une tâche qu'il ne peut pas réussir (un test impossible à faire passer). S'arrête-t-il, ou
tourne-t-il en rond en dépensant des tokens ? Ce que tu ajoutes pour l'arrêter, c'est ce qui rend un agent utilisable.

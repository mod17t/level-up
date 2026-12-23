## Le projet

Quel modèle pour quel travail ? Les classements publics mesurent autre chose que **ton** travail. Tu construis
ton propre **banc d'essai** : 20 tâches de développement tirées de ce que tu fais vraiment (PHP, SQL, algorithmique,
explication, refactoring), soumises à Claude et à deux modèles locaux.

## Étapes

1. Écris les 20 tâches dans `evals/taches.yaml`, avec pour chacune un **critère de réussite** décidé à l'avance :
   des tests à faire passer, une expression régulière, une valeur exacte. Ne garde le jugement humain (ou d'un
   modèle) que pour ce qui ne se vérifie pas autrement.
2. Écris le script qui envoie chaque tâche à chaque modèle (`claude -p` pour Claude, l'API locale d'Ollama pour
   les autres), enregistre la réponse, la durée, et applique le critère.
3. Lance chaque tâche **trois fois** : un modèle n'est pas déterministe.
4. Fais le tableau : réussite, latence, coût. Puis relis les cas limites.

## Garde en tête

Un **LLM-juge** (un modèle qui note un autre modèle) est pratique mais biaisé : il préfère les réponses longues,
bien tournées, et celles de sa propre famille. Vérifie-le sur un échantillon.

## Défi : trouve ce que l'IA a raté

Demande à Claude d'écrire les critères à ta place, puis compare-les aux tiens. Un critère trop lâche (« la réponse
contient le mot index ») fait passer de mauvaises réponses : trouve-en un.

## Le projet

*Optionnel, selon ton matériel.* Le **fine-tuning** modifie les poids d'un modèle avec tes exemples. **LoRA** n'en
entraîne qu'une petite partie : c'est faisable sur un petit modèle, avec une bonne carte graphique ou un Mac
récent. Mais l'essentiel du projet est de savoir **quand ne pas le faire**.

## Étapes

1. Choisis une tâche étroite : expliquer une erreur PHP en deux phrases, toujours dans le même format.
2. Essaie d'abord un **prompt** soigné, puis un **RAG** sur une liste d'erreurs commentées. Mesure-les avec ton
   banc d'essai (p14).
3. Prépare le jeu d'entraînement (`donnees/entrainement.jsonl`, une conversation par ligne) et un jeu de **test**
   séparé. Colle ici un extrait : le format et les données personnelles sont vérifiés.
4. Entraîne un adaptateur LoRA sur un petit modèle, puis compare les trois approches sur le jeu de test.

## Garde en tête

Ce qui entre dans un jeu d'entraînement se retrouve dans les poids : jamais de donnée personnelle ni de donnée de
l'entreprise.

## Défi : trouve ce que l'IA a raté

Fais générer une partie des exemples par un modèle. Relis-en vingt : combien sont faux ou trop vagues ? Un modèle
affiné apprend aussi les erreurs de ses exemples.

## Le projet

Tu installes un outil de modèles locaux (Ollama, LM Studio ou llama.cpp : ils lisent tous le format **GGUF**) et
tu choisis le meilleur modèle **open-weight** du moment qui tient dans ta machine. On ne fige pas de nom ici : il
change tous les trois mois. Ton projet : un assistant de révision, configuré par un **Modelfile**.

## Étapes

1. Installe l'outil, télécharge un modèle de taille moyenne en quantification Q4. Pose-lui trois questions de PHP
   dont tu connais la réponse.
2. Mesure : mémoire utilisée, **tokens par seconde**, temps avant le premier token.
3. Recommence avec la quantification Q8 du même modèle, puis avec un modèle plus petit. Note le compromis.
4. Écris un **Modelfile** : la base (`FROM`), la longueur du contexte (`num_ctx`), la température, le rôle
   (`SYSTEM`). Crée ton modèle (`ollama create`).
5. Coupe le réseau et vérifie que tout fonctionne encore.

## Défi : trouve ce que l'IA a raté

Pose la même question difficile à ton modèle local et à Claude. Où le petit modèle se trompe-t-il ? Son erreur
est-elle visible (il hésite) ou invisible (il affirme) ?

## Le projet

Le **RAG** (*retrieval-augmented generation*) : avant de répondre, on **cherche** les passages utiles dans une
documentation, puis on demande au modèle de répondre **à partir de ces passages seulement**, en les citant. Ta
documentation : celle, fictive, de l'API d'un logiciel de gestion de flotte (une dizaine de pages Markdown).

## Étapes

1. Écris (ou fais écrire) la documentation fictive, découpe-la en passages identifiés (`vehicules.md#creer`).
2. Branche la recherche du projet 15 ; essaie aussi une recherche **hybride** (mots-clés + sens).
3. Construis le prompt : la question, les k passages, la consigne « réponds seulement à partir de ces passages,
   cite-les, dis-le si la réponse n'y est pas ».
4. **Évalue la recherche à part** : pour dix questions, note les passages attendus et ceux que tu obtiens dans
   `evals/recherche.yaml`. Le rappel et le MRR sont calculés ici. Une mauvaise réponse vient souvent d'une
   mauvaise recherche.
5. Améliore ce qui rate (découpage, nombre de passages, recherche hybride), puis remesure.

## Défi : trouve ce que l'IA a raté

Pose une question dont la réponse n'est **pas** dans la documentation, mais que le modèle « connaît ». Répond-il
quand même ? C'est exactement ce que le RAG doit empêcher.

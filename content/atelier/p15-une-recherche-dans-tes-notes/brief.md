## Le projet

Tu écris une **recherche par le sens** dans tes notes. Une note devient un **vecteur** de quelques centaines de
nombres (un *embedding*), calculé par un modèle local spécialisé. Deux textes proches en sens donnent des vecteurs
proches : chercher, c'est trouver les vecteurs les plus proches de celui de la question.

## Étapes

1. Exporte tes notes (ou écris-en vingt, sur les notions du parcours).
2. **Découpe**-les en passages de quelques phrases, avec un léger chevauchement.
3. Calcule l'embedding de chaque passage avec un modèle d'embeddings local ; range-les dans un fichier.
4. Écris la **similarité cosinus** toi-même (produit scalaire divisé par le produit des normes), puis la recherche
   des k passages les plus proches d'une question.
5. Compare avec une recherche par mots-clés (`LIKE`, ou l'index plein texte de MySQL) sur les mêmes questions.

## Défi : trouve ce que l'IA a raté

Demande à Claude quelle taille de découpage choisir. Puis mesure sur tes cinq questions : son conseil était-il le
bon pour **tes** notes ?

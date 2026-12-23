- Depot-gare fusionne (4), parc-dépôt fusionne (3), gare-parc est redondante (toujours 3), port-quai fusionne
  (2).
- À taille égale, la condition `taille[ra] < taille[rb]` est fausse : b passe sous a.
- La compression ne change pas les groupes, seulement la forme des arbres : elle rend les recherches suivantes
  plus courtes.
- Union-find est fait pour les fusions ; dès qu'il faut séparer, on revient aux parcours de l'étape 5.

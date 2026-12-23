- `secteurs` lance `atteignables` seulement depuis les carrefours pas encore rangés ; l'ensemble `ranges`
  garantit qu'aucun carrefour n'est visité deux fois.
- Le tri final range les secteurs par leur premier carrefour, puisque chacun est déjà trié.
- `sont_relies` n'a besoin que d'un parcours depuis `a` ; on pourrait s'arrêter dès que `b` est atteint.
- k secteurs se relient avec k − 1 trottoirs (un de chaque secteur vers le suivant), et pas moins : chaque
  trottoir ne peut fusionner que deux secteurs.
- La pile explicite tient sur les enfilades de 10 000 carrefours, là où une version récursive planterait.

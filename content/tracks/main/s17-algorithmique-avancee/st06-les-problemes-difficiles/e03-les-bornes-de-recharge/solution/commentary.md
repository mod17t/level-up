- **Exact, borné par la réponse** : une rue sans borne `(u, v)` ne peut être couverte que par `u` ou par `v`. On
  essaie les deux, avec une borne de moins à placer. L'arbre de recherche a au plus 2ᵏ feuilles : pour k = 12,
  4 096, contre 2⁴⁰ ensembles de carrefours. Le coût est O(2ᵏ × m), presque indépendant de `n`.
- **Le plus petit** : en essayant k = 0, 1, 2… dans l'ordre, le premier placement trouvé est minimal. La somme
  des 2ᵏ pour k ≤ 12 reste inférieure à 2¹³.
- **Approché** : pour chaque rue encore sans borne, poser une borne à **ses deux bouts**. Les rues qui ont
  déclenché un ajout n'ont aucun bout commun ; le meilleur placement en couvre chacune par un bout distinct, donc
  il compte au moins autant de bornes qu'il y a de ces rues, et on en pose le double.
- Un tableau de booléens indexé par carrefour garde l'approché en O(n + m), et la liste triée sort d'un simple
  parcours de `0` à `n - 1`.

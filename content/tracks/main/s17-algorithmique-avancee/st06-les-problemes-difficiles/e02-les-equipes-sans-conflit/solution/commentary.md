- **Vérifier un certificat**, c'est d'abord vérifier sa **forme** : taille au plus `k`, pas de doublon (sinon
  `[1, 1]` passerait pour deux bornes), valeurs dans les limites. Ensuite seulement, chaque rue. Un `set` rend le
  test d'appartenance O(1) : O(n + m) en tout.
- **La réduction** : un groupe est lié deux à deux, une équipe ne l'est jamais. Dans le graphe **complémentaire**
  (une arête entre deux robots **sans** affinité), un groupe devient exactement une équipe. On construit ce graphe,
  on appelle `plus_grande_equipe`, et sa réponse est déjà celle qu'on cherche.
- `frozenset((u, v))` identifie la paire sans ordre : `(0, 1)` et `(1, 0)` sont la même affinité.
- Construire le complémentaire coûte O(n²) : polynomial. Toute la difficulté reste dans `plus_grande_equipe`. Les
  deux problèmes (groupe, appelé « clique », et ensemble indépendant) sont aussi difficiles l'un que l'autre.

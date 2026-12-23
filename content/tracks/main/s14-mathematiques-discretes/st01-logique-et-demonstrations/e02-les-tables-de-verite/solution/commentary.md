- `contre_exemple` est la fonction de base : parcourir les lignes et **s'arrêter à la première** fausse. Les deux
  autres s'en déduisent : une tautologie n'a pas de contre-exemple, et deux formules sont équivalentes si
  « f a la même valeur que g » est une tautologie.
- Parcourir `product` directement plutôt que la liste de `lignes` évite de construire 2ⁿ tuples quand un
  contre-exemple arrive tôt.
- `bool(…)` protège d'une formule qui renverrait `0` ou `None` au lieu de `False`.
- Le coût est O(2ⁿ) appels : la vérification par table n'est possible que pour quelques dizaines de variables au
  plus. Au-delà, on démontre, ou on utilise un solveur.

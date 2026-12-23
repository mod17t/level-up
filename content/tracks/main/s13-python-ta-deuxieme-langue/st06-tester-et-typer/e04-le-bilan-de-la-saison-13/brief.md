- Python ne convertit pas implicitement entre types ; les variables sont des références vers des objets.
- Une valeur par défaut est évaluée une fois, à la définition ; `functools.wraps` garde l'identité de la
  fonction décorée.
- Une dataclass valide dans `__post_init__` ; un générateur ne se parcourt qu'une fois.
- Les tests visent les frontières ; les annotations sont vérifiées par des outils, pas à l'exécution.

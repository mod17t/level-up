- Chaque fabrique renvoie une fonction qui **capture** son paramètre : `poids_max(25)` et `poids_max(5)` sont
  deux règles indépendantes.
- `frozenset(zones)` fait une copie au moment de la fabrication : la règle ne dépend plus de la liste de
  l'appelant, et le test d'appartenance devient rapide. Sans copie, la fermeture lirait la liste au moment de
  l'appel, avec ses modifications.
- `all(...)` sur un générateur s'arrête à la première règle qui refuse, et vaut `True` sans règle.
- `refus` est une compréhension sur `regles.items()` : l'ordre est celui du dict.

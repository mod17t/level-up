## Ticket VOL-1544 · Les sens uniques

Le plan de circulation des robots compte `n` carrefours numérotés de `0` à `n - 1`, et `rues` est une liste de
couples `(a, b)` : une rue à sens unique de `a` vers `b`. Dans `circulation.py`, écris :

- **`zones(n, rues)`** : les groupes de carrefours qui s'atteignent tous mutuellement (chacun peut aller vers
  chacun des autres et revenir). Chaque zone est la liste triée de ses carrefours ; les zones sont triées par
  leur plus petit carrefour. Un carrefour isolé forme une zone à lui seul.
- **`zones_sans_sortie(n, rues)`** : parmi ces zones, celles dont aucune rue ne sort vers une autre zone, dans
  le même format.
- **`passages_a_ouvrir(n, rues)`** : le plus petit nombre de nouvelles rues à sens unique à ajouter pour que
  chaque carrefour puisse atteindre tous les autres. 0 s'il n'y a qu'une zone (ou aucun carrefour).

Exemple : avec `n = 4` et `rues = [(0, 1), (1, 0), (1, 2), (3, 2)]`, les zones sont `[[0, 1], [2], [3]]`, la
seule zone sans sortie est `[2]`, et il faut ouvrir 2 passages (par exemple de 2 vers 3 et de 2 vers 0).

Le plan peut compter des dizaines de milliers de carrefours et des rues en double ; un robot peut devoir traverser des
milliers de carrefours d'affilée. La liste `rues` ne doit pas être modifiée.

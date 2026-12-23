## Ticket VOL-1162 · Les probabilités exactes

L'équipe maintenance veut une petite bibliothèque de probabilités **exactes** sur des univers finis et
équiprobables. Un **univers** est une liste d'issues, toutes de même probabilité ; un **événement** est une
fonction `issue -> bool` ; une **variable** est une fonction `issue -> nombre`. Tous les résultats sont des
`Fraction` (ou des dict de `Fraction`). `probas.py` contient déjà `probabilite(univers, A)`. Écris :

- **`conditionnelle(univers, A, B)`** : P(A | B), ou `None` si P(B) = 0.
- **`independants(univers, A, B)`** : `True` si P(A ∩ B) = P(A) × P(B).
- **`esperance(univers, X)`** : E[X].
- **`loi(univers, X)`** : le dict `{valeur: P(X = valeur)}`, pour chaque valeur prise par X.

```python
from itertools import product
deux_des = list(product(range(1, 7), repeat=2))
somme_7 = lambda i: i[0] + i[1] == 7
premier_6 = lambda i: i[0] == 6

conditionnelle(deux_des, premier_6, somme_7)      # Fraction(1, 6)
independants(deux_des, premier_6, somme_7)        # True
esperance(deux_des, lambda i: i[0] + i[1])        # Fraction(7, 1)
loi(deux_des, lambda i: max(i))[6]                # Fraction(11, 36)
```

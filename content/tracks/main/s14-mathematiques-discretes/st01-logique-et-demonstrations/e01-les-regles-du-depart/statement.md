## Exemple commenté : tables de vérité et règles

```python
from itertools import product


def implique(a, b):
    return (not a) or b


def table(formule, n):
    """Les 2ⁿ lignes de la table : (valeurs, résultat)."""
    return [(v, formule(*v)) for v in product((False, True), repeat=n)]


# A ⇒ B et sa contraposée non B ⇒ non A ont la même colonne :
print([r for _, r in table(lambda a, b: implique(a, b), 2)])            # [True, True, False, True]
print([r for _, r in table(lambda a, b: implique(not b, not a), 2)])    # [True, True, False, True]
# La réciproque B ⇒ A, non :
print([r for _, r in table(lambda a, b: implique(b, a), 2)])            # [True, False, True, True]
```

- `product((False, True), repeat=n)` énumère les 2ⁿ combinaisons : c'est la preuve par cas complète.
- Deux formules sont **équivalentes** si leurs colonnes sont identiques. La contraposée l'est, la réciproque
  non : la ligne `a = False, b = True` les sépare.

Un moteur de règles applique des règles « si toutes les prémisses sont vraies, alors la conclusion l'est » :

```python
regles = [(["pleine", "testee"], "prete"), (["prete", "quai_libre"], "depart")]
faits = {"pleine", "testee", "quai_libre"}
# « prete » se déduit de la règle 0, puis « depart » de la règle 1 : la preuve de « depart » est [0, 1].
```

L'ordre des règles dans la liste n'a pas d'importance pour le résultat : on continue tant qu'une règle peut
encore s'appliquer.

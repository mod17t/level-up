## Ticket VOL-1102 · Les tables de vérité

Avant de toucher au moteur de règles, l'équipe veut un outil qui vérifie les conditions qu'elle simplifie à la
main. Une **formule** de `n` variables est une fonction Python qui prend `n` booléens et renvoie un booléen.

`logique.py` contient déjà `implique(a, b)` et `lignes(n)`, qui renvoie les 2ⁿ combinaisons de `n` booléens
dans l'ordre de `itertools.product((False, True), repeat=n)`. Écris :

- **`tautologie(formule, n)`** : `True` si la formule est vraie sur toutes les lignes.
- **`equivalentes(f, g, n)`** : `True` si les deux formules ont la même valeur sur toutes les lignes.
- **`contre_exemple(formule, n)`** : la **première** ligne (un tuple de `n` booléens, dans l'ordre de `lignes`)
  où la formule est fausse, ou `None` si c'est une tautologie.

```python
tautologie(lambda a, b: implique(a and b, a), 2)                          # True
equivalentes(lambda a, b: implique(a, b), lambda a, b: implique(b, a), 2) # False
contre_exemple(lambda a, b: implique(a, b), 2)                            # (True, False)
contre_exemple(lambda: True, 0)                                           # None
```

Avec `n = 0`, il y a une seule ligne, le tuple vide.

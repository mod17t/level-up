## Ticket VOL-1132 · Les mélanges de casiers

Le soir, les colis sont redistribués entre les casiers. `compter.py` contient `binomial(n, k)` de l'exemple.
Écris, en résultats **exacts** (des entiers Python) :

- **`combinaisons_avec_repetition(n, k)`** : le nombre de façons de choisir `k` objets parmi `n` types, l'ordre
  ne comptant pas et un type pouvant être choisi plusieurs fois.
- **`derangements(n)`** : le nombre de façons de redistribuer `n` colis dans leurs `n` casiers (un par casier)
  sans qu'**aucun** ne revienne dans le sien.
- **`surjections(k, n)`** : le nombre de façons d'envoyer `k` colis distincts dans `n` casiers distincts (un
  casier peut en recevoir plusieurs) de sorte qu'**aucun casier ne reste vide**.

```python
combinaisons_avec_repetition(3, 2)   # 6 : aa, ab, ac, bb, bc, cc
derangements(4)                      # 9
surjections(3, 2)                    # 6
surjections(2, 3)                    # 0 : deux colis ne remplissent pas trois casiers
```

Par convention, `combinaisons_avec_repetition(0, 0)`, `derangements(0)` et `surjections(0, 0)` valent 1. Les
valeurs vont jusqu'à quelques centaines de colis.

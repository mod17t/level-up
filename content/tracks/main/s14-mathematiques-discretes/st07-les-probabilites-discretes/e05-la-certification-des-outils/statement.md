## Ticket VOL-1100 · La certification des outils

Avant l'ouverture des trois nouvelles villes, l'organisme de certification pose une règle : un outil de Volta
ne se contente plus de répondre, il fournit une **preuve** que l'on peut vérifier sans refaire son calcul. Quand
la réponse est « impossible », la preuve est d'autant plus nécessaire. Écris dans `certification.py` :

### L'inverse certifié

- **`inverse_certifie(a, m)`**, pour `m >= 2` et `a` entier quelconque (négatif, nul ou plus grand que `m`) :
  - `("inverse", x)` si `a` est inversible modulo `m`, avec `0 <= x < m` et `a·x ≡ 1 (mod m)` ;
  - sinon `("diviseur", g)` : un entier `g > 1` qui divise à la fois `a` et `m`, preuve qu'aucun inverse
    n'existe.

Les nombres ont jusqu'à trois cents chiffres.

### Le vérificateur des équipes

Les robots sont numérotés de `0` à `n - 1` ; chaque paire `(u, v)` de `incompatibles`, avec `u != v`, doit être
séparée entre deux équipes. L'outil de répartition répond par `("equipes", camps)` ou `("cycle", robots)`.
Écris **`verifie_equipes(n, incompatibles, reponse)`**, qui renvoie `True` si et seulement si la réponse est une
preuve valable :

- `("equipes", camps)` : `camps` est une liste de `n` valeurs `0` ou `1` qui sépare chaque paire incompatible ;
- `("cycle", robots)` : une liste non vide de robots, de **longueur impaire**, où chaque robot est incompatible
  avec le suivant, et le dernier avec le premier. Un même robot **peut** y apparaître plusieurs fois.

Toute autre réponse (autre sorte, liste de mauvaise longueur, valeur inattendue) donne `False`, sans exception.
Le plan a jusqu'à cent mille robots et cent mille paires, et une boucle peut compter cent mille robots.

### La chance d'une répartition au hasard

**`chance_equipes_valides(n, incompatibles)`** : chaque robot tire son équipe à pile ou face, indépendamment des
autres. Renvoie, en `Fraction`, la probabilité exacte que toutes les paires incompatibles soient séparées.
Mêmes tailles, `n >= 1`.

```python
inverse_certifie(7, 26)                            # ("inverse", 15)
inverse_certifie(4, 10)                            # ("diviseur", 2)
verifie_equipes(3, [(0, 1), (1, 2), (2, 0)], ("cycle", [0, 1, 2]))     # True
verifie_equipes(3, [(0, 1), (1, 2)], ("equipes", [0, 1, 0]))           # True
verifie_equipes(3, [(0, 1), (1, 2)], ("cycle", [0, 1, 2]))             # False : 2 et 0 sont compatibles
chance_equipes_valides(2, [(0, 1)])                # Fraction(1, 2)
chance_equipes_valides(3, [(0, 1), (1, 2), (2, 0)])  # Fraction(0, 1)
```

Aucune liste reçue ne doit être modifiée, et rien ne doit être récursif.

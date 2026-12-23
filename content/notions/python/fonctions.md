---
title: Les fonctions en Python
level: 3
kind: procedural
minutes: 7
summary: Paramètres positionnels, nommés, par défaut, *args et **kwargs ; le piège du défaut modifiable ; les fonctions comme valeurs, les fermetures et nonlocal.
seeAlso: [python.decorateurs, python.bases]
---
## Les paramètres

```python
def planifier(robot, colis, /, zone="centre", *, urgent=False, **options):
    ...

planifier("R-07", lot, "gare", urgent=True, trace=True)
```

- avant `/` : positionnels seulement ; après `*` : **nommés seulement** (`urgent=True`, jamais un `True` perdu
  au milieu des arguments) ;
- `*args` récupère les positionnels en trop dans un tuple, `**kwargs` les nommés en trop dans un dict ;
- à l'appel, `f(*liste)` et `f(**dico)` font l'inverse : ils déplient.

## Le piège du défaut modifiable

La valeur par défaut est évaluée **une seule fois**, à la définition de la fonction :

```python
def ajouter(colis, lot=[]):      # la même liste pour tous les appels
    lot.append(colis)
    return lot
```

Le deuxième appel retrouve le colis du premier. La forme correcte : `lot=None`, puis
`if lot is None: lot = []`.

## Les fonctions sont des valeurs

Une fonction se range dans une variable, se passe en argument, se renvoie :

```python
regles = {"poids": verifier_poids, "zone": verifier_zone}
for nom, regle in regles.items():
    regle(colis)
```

`lambda c: c.poids` est une petite fonction anonyme d'une seule expression.

## Les fermetures

Une fonction définie dans une autre garde l'accès aux variables de celle qui l'entoure, même après son retour :

```python
def compteur():
    n = 0
    def suivant():
        nonlocal n          # sans nonlocal, n += 1 crée une variable locale : UnboundLocalError
        n += 1
        return n
    return suivant
```

Chaque appel de `compteur()` crée un nouveau `n`. C'est l'équivalent du `use (&$n)` de PHP.

**Piège de la liaison tardive** : `[lambda: i for i in range(3)]` donne trois fonctions qui renvoient toutes
`2`, car elles lisent `i` au moment de l'appel. On fige la valeur avec un paramètre par défaut :
`lambda i=i: i`.

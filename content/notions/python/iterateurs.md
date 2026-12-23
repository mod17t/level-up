---
title: Itérateurs et générateurs
level: 3
kind: conceptual
minutes: 7
summary: Le protocole d'itération (iter, next, StopIteration), les générateurs qui produisent les valeurs à la demande, et les outils d'itertools pour construire des chaînes de traitement paresseuses.
seeAlso: [php.generateurs, python.collections]
---
## Itérable et itérateur

Un **itérable** sait fournir un itérateur (`iter(x)`) : liste, dict, fichier, chaîne. Un **itérateur** donne
l'élément suivant (`next(it)`) et lève `StopIteration` quand il n'y en a plus. La boucle `for` fait exactement
cela.

Une liste se parcourt autant de fois qu'on veut. Un itérateur, **une seule fois** : une fois épuisé, il ne
donne plus rien, sans erreur.

## Les générateurs

```python
def lire_trames(lignes):
    for ligne in lignes:
        if ligne.startswith("#"):
            continue
        robot, charge = ligne.split(";")
        yield robot, float(charge)
```

Appeler `lire_trames(f)` **n'exécute rien** : cela renvoie un générateur. Le corps avance jusqu'au prochain
`yield` à chaque `next`, puis s'y met en pause. Mémoire constante, même pour un fichier de 10 Go ou un flux
sans fin.

`(x * 2 for x in xs)` est une expression génératrice : une compréhension paresseuse.

## Chaîner

```python
trames = lire_trames(fichier)
faibles = ((r, c) for r, c in trames if c < 20)
premieres = itertools.islice(faibles, 10)
```

Rien n'est lu tant que personne ne consomme `premieres` ; et on s'arrête dès les dix trouvées.

## itertools

| Outil | Rôle |
|---|---|
| `islice(it, n)` | les n premiers (un itérateur ne se découpe pas avec `[:n]`) |
| `pairwise(it)` | `(a, b), (b, c), …` : deux éléments consécutifs |
| `groupby(it, key)` | regroupe les éléments **consécutifs** de même clé (trier d'abord si besoin) |
| `chain(a, b)` | à la suite |
| `count()`, `cycle(xs)` | sans fin |
| `accumulate(xs)` | les sommes cumulées |

`yield from autre()` délègue à un autre générateur.

## Quand ne pas l'utiliser

Si tu dois parcourir plusieurs fois, trier, ou connaître la longueur : fais une liste (`list(gen)`), en
connaissance de cause.

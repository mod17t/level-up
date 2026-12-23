## Le pont avec PHP

À la saison 7, tu as lu un relevé de 2 Go avec `yield` en PHP pour ne pas tout charger en mémoire. Python
repose entièrement sur cette idée : `for`, `sum`, `sorted`, `dict(...)`, `zip` acceptent tous des
**itérables**, et la bibliothèque standard fournit de quoi les assembler.

## Le protocole

```python
trames = ["R-07;54.2", "R-12;18.0"]
it = iter(trames)      # un itérateur sur la liste
next(it)               # "R-07;54.2"
next(it)               # "R-12;18.0"
next(it)               # StopIteration
```

La boucle `for` appelle `iter` puis `next` jusqu'à `StopIteration`. Une liste est itérable autant de fois
qu'on veut ; un **itérateur** (un fichier ouvert, un générateur, `zip`, `map`) ne se parcourt qu'**une fois**,
puis ne donne plus rien, sans erreur.

## Les générateurs

```python
def lire_trames(lignes):
    for ligne in lignes:
        ligne = ligne.strip()
        if not ligne or ligne.startswith("#"):
            continue
        robot, charge = ligne.split(";")
        yield robot, float(charge)
```

Appeler `lire_trames(fichier)` ne lit **rien** : cela crée un générateur. Chaque `next` exécute le corps
jusqu'au prochain `yield`, renvoie la valeur, et met la fonction en pause, variables locales comprises. La
mémoire utilisée ne dépend pas de la taille du flux.

## Les chaînes de traitement

```python
trames = lire_trames(flux)
faibles = ((r, c) for r, c in trames if c < 20)          # expression génératrice
premieres = itertools.islice(faibles, 10)
for robot, charge in premieres:
    alerter(robot, charge)
```

Chaque étape tire sur la précédente, une valeur à la fois. Dès que dix trames faibles sont trouvées, plus rien
n'est lu : c'est ce qui rend possible un flux **sans fin**.

## itertools

```python
from itertools import islice, pairwise, groupby, chain

list(pairwise([1, 4, 9]))                 # [(1, 4), (4, 9)] : les écarts, les vitesses
for robot, groupe in groupby(trames, key=lambda t: t[0]):
    ...                                   # les trames CONSÉCUTIVES d'un même robot
```

`groupby` ne regroupe que des éléments **qui se suivent** (comme `uniq` en shell) : sur un flux mélangé, il
faut trier d'abord, ce qui oblige à tout charger. Sur un flux sans fin, on garde plutôt un petit état par clé
dans un dict.

## État et générateur

Un générateur peut garder un état entre deux `yield` : la dernière charge vue de chaque robot, pour détecter
le moment où elle **passe** sous un seuil (et ne pas alerter à chaque trame tant qu'elle y reste).

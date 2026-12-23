## Le pont avec PHP

En PHP, `array` fait tout : liste, dictionnaire, pile, ensemble. Python sépare ces rôles en quatre types, et
chacun dit ce qu'on veut faire des données. Le code devient plus court **et** plus explicite.

```python
robots = ["R-07", "R-12", "R-03"]                 # list : une suite, modifiable
position = (48.8566, 2.3522)                      # tuple : un enregistrement fixe
charges = {"R-07": 82, "R-12": 14}                # dict : clé → valeur
zones_servies = {"gare", "nord", "gare"}          # set : {"gare", "nord"}, sans doublon
```

## Trier sur plusieurs critères

`sorted` accepte une **clé** : une fonction qui donne, pour chaque élément, la valeur à comparer. Une clé
faite d'un tuple compare le premier élément, puis le deuxième en cas d'égalité, etc. :

```python
a_preparer = sorted(colis, key=lambda c: (-c["priorite"], c["poids"], c["id"]))
```

Le signe moins inverse l'ordre d'un nombre. Pour inverser l'ordre d'une chaîne, on ne peut pas mettre de signe
moins : on trie en deux passes (le tri est **stable**) ou avec `reverse=True` sur tout.

## Les compréhensions

La boucle d'accumulation PHP :

```php
$ids = [];
foreach ($colis as $c) {
    if ($c['poids'] > 5) { $ids[] = $c['id']; }
}
```

s'écrit en une expression :

```python
ids = [c["id"] for c in colis if c["poids"] > 5]
poids_par_id = {c["id"]: c["poids"] for c in colis}
quartiers = {c["quartier"] for c in colis}
poids_total = sum(c["poids"] for c in colis)
```

Une compréhension **construit** une collection ; elle ne sert pas à exécuter des actions (`[print(x) for x in
xs]` est un contresens). Si elle ne tient plus sur une ligne lisible, reviens à une boucle.

## Compter et regrouper

```python
from collections import Counter, defaultdict

par_zone = Counter(c["zone"] for c in colis)       # Counter({"gare": 12, "nord": 9, …})
par_zone.most_common(2)                            # [("gare", 12), ("nord", 9)]

groupes = defaultdict(list)
for c in colis:
    groupes[c["quartier"]].append(c["id"])
```

`most_common` départage les égalités par ordre d'apparition : si l'ordre des ex æquo compte, trie toi-même.

## Partager ou copier

Une variable est une étiquette. `b = a` pose une seconde étiquette sur **le même** objet ; modifier `b`
modifie `a`. `list(a)`, `a.copy()`, `dict(d)` copient le premier niveau : les objets contenus (listes dans un
dict…) restent partagés. `copy.deepcopy` copie tout.

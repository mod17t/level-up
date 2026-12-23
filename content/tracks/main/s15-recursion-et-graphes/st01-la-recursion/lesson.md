## Un problème qui contient des problèmes

Une zone de Volta a des colis et des sous-zones, qui sont elles-mêmes des zones :

```python
ville = {
    "nom": "ville",
    "colis": [2.0],
    "sous_zones": [
        {"nom": "nord", "colis": [1.5, 3.0], "sous_zones": [
            {"nom": "gare", "colis": [4.0], "sous_zones": []},
        ]},
        {"nom": "sud", "colis": [], "sous_zones": []},
    ],
}
```

Combien pèsent tous les colis de la ville ? Une boucle ne suffit pas : on ne sait pas combien de niveaux
imbriquer. Mais le problème a une forme récursive : **le poids d'une zone, c'est le poids de ses colis plus le
poids de chacune de ses sous-zones**.

```python
def poids_total(zone):
    total = sum(zone["colis"])
    for sous_zone in zone["sous_zones"]:
        total += poids_total(sous_zone)
    return total
```

## Les deux règles

1. **Un cas de base** : une zone sans sous-zone donne sa réponse sans rappel. Ici, la boucle ne tourne pas.
2. **Une progression** : chaque appel porte sur une zone plus petite, donc on finit par atteindre le cas de base.

Pour écrire une fonction récursive, **fais confiance à l'appel** : suppose que `poids_total(sous_zone)` est
juste, et demande-toi seulement comment combiner ces réponses pour la zone courante.

## Prouver une fonction récursive : la récurrence

« Faire confiance à l'appel » n'est pas un pari : c'est la **preuve par récurrence** de la saison 14, appliquée à
une fonction, et la cousine récursive des invariants de boucle de la saison 4.

1. **Le cas de base est juste** : pour une zone sans sous-zone, `poids_total` renvoie la somme de ses colis.
2. **Si les appels sur les problèmes plus petits sont justes, l'appel courant l'est aussi** : en supposant que
   chaque `poids_total(sous_zone)` renvoie le bon poids, la somme des colis plus ces poids est bien le poids de
   la zone.
3. **La progression** garantit qu'on finit sur des cas de base : chaque appel porte sur une arborescence
   strictement plus petite.

Ces trois points couvrent toutes les zones, quelle que soit leur profondeur. Quand tu n'arrives pas à écrire le
point 2, c'est souvent que la fonction doit renvoyer **plus d'informations** (un chemin en plus d'un poids, par
exemple).

## La pile d'appels

Chaque appel en attente occupe un cadre sur la pile d'appels. Pour la ville : `poids_total(ville)` attend
`poids_total(nord)`, qui attend `poids_total(gare)`. Gare répond 4.0, nord reprend et répond 8.5, la ville
reprend…

```python
def descendre(n):
    print("avant", n)     # à la descente : 3, 2, 1
    if n > 1:
        descendre(n - 1)
    print("après", n)     # à la remontée : 1, 2, 3
```

Ce qui est écrit **avant** l'appel suit l'ordre de la descente ; ce qui est écrit **après** suit l'ordre inverse.

## Les chemins

Pour trouver le chemin vers une zone, on renvoie une valeur qui remonte : `None` si la zone n'est pas dans ce
sous-arbre, sinon la liste des noms. Chaque niveau ajoute son nom devant le chemin reçu.

## Quand la profondeur explose

Python refuse d'empiler plus d'environ 1000 appels (`RecursionError`). Dans le correcteur de Level Up, la pile
est encore plus petite quand l'appel récursif passe par un générateur ou une fonction C (`sum(f(x) for x in …)`,
`max(…)`) : quelques dizaines de niveaux. Pour une arborescence de milliers de niveaux, on remplace la pile
d'appels par une **pile explicite** :

```python
def poids_total(zone):
    total, a_voir = 0, [zone]
    while a_voir:
        z = a_voir.pop()
        total += sum(z["colis"])
        a_voir.extend(z["sous_zones"])
    return total
```

Ce que la récursion faisait implicitement (retenir ce qui reste à visiter), la liste le fait explicitement. Si
l'**ordre** de visite compte, souviens-toi que `pop` sort le dernier élément ajouté. Et si chaque élément doit
porter une information (sa profondeur, son chemin), empile des tuples : `(zone, profondeur)`.

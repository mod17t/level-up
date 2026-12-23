## Exemple commenté : trois fonctions récursives

Avec la ville de la fiche (ville → nord → gare, et ville → sud) :

```python
def nombre_de_zones(zone):
    return 1 + sum(nombre_de_zones(s) for s in zone["sous_zones"])


def plus_profonde(zone, niveau=1):
    meilleur = (niveau, zone["nom"])
    for s in zone["sous_zones"]:
        meilleur = max(meilleur, plus_profonde(s, niveau + 1))
    print("remonte", zone["nom"])
    return meilleur


def chemin_vers(zone, nom):
    if zone["nom"] == nom:
        return [nom]
    for s in zone["sous_zones"]:
        trouve = chemin_vers(s, nom)
        if trouve is not None:
            return [zone["nom"]] + trouve
    return None
```

1. `nombre_de_zones` : une zone compte pour 1, plus le nombre de zones de chaque sous-zone. Pour une zone sans
   sous-zone, `sum` d'une suite vide vaut 0 : c'est le cas de base, sans `if`.
2. `plus_profonde` transmet le **niveau** en descendant (un paramètre) et renvoie le meilleur résultat en
   remontant. `print` est après la boucle : il s'exécute à la remontée.
3. `chemin_vers` remonte `None` (« pas ici ») ou un chemin, que chaque niveau complète par son nom. Il s'arrête
   dès qu'une sous-zone a trouvé.

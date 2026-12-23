## Exemple commenté : le tri des colis

L'ancien script prépare la file des colis à charger : seulement ceux en stock, la priorité la plus haute
d'abord, puis les plus légers, et l'identifiant pour départager. Version PHP traduite telle quelle :

```python
def file_de_chargement(colis):
    prets = []
    for c in colis:
        if c["en_stock"]:
            prets.append(c)
    prets.sort(key=lambda c: c["id"])
    prets.sort(key=lambda c: c["poids"])
    prets.sort(key=lambda c: c["priorite"], reverse=True)
    resultat = []
    for c in prets:
        resultat.append(c["id"])
    return resultat
```

Version Python idiomatique :

```python
def file_de_chargement(colis):
    prets = [c for c in colis if c["en_stock"]]
    ordonnes = sorted(prets, key=lambda c: (-c["priorite"], c["poids"], c["id"]))
    return [c["id"] for c in ordonnes]
```

1. La compréhension filtre en une ligne : « les colis, pour ceux qui sont en stock ».
2. Une seule clé de tri faite d'un **tuple** : comparée élément par élément. `-c["priorite"]` met la
   priorité haute en tête ; à priorité égale, le poids croissant ; à poids égal, l'identifiant.
3. La première version obtenait le même résultat avec trois tris successifs, du critère le moins important
   au plus important : cela marche parce que le tri de Python est **stable**, mais l'intention est cachée.
4. La seconde compréhension extrait les identifiants.

Avec `[{"id": "C-9", "priorite": 1, "poids": 2.0, "en_stock": True}, {"id": "C-2", "priorite": 3, "poids":
4.5, "en_stock": True}, {"id": "C-5", "priorite": 3, "poids": 1.0, "en_stock": False}]`, la file vaut
`["C-2", "C-9"]`.

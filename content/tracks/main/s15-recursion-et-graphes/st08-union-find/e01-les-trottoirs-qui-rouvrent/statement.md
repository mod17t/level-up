## Exemple commenté : compter les secteurs après chaque réouverture

Avec la classe `UnionFind` de la fiche (union par taille, compression de chemin) :

```python
CARREFOURS = ["depot", "gare", "parc", "port", "quai"]
REOUVERTURES = [("depot", "gare"), ("parc", "depot"), ("gare", "parc"), ("port", "quai")]


def apres_chaque_reouverture(carrefours, reouvertures):
    uf = UnionFind(carrefours)
    secteurs = []
    for a, b in reouvertures:
        uf.unir(a, b)
        secteurs.append(uf.groupes)
    return secteurs
```

1. Au départ, chaque carrefour est son propre secteur : `uf.groupes` vaut 5.
2. Chaque réouverture appelle `unir`. Si les deux carrefours étaient dans deux secteurs différents, ceux-ci
   fusionnent et le nombre baisse de 1.
3. Si les deux carrefours étaient déjà reliés (par un autre chemin), `unir` ne fait rien et renvoie `False` :
   le trottoir est redondant.
4. Chaque opération est quasi constante : on peut traiter des centaines de milliers de réouvertures sans
   jamais relancer de parcours.

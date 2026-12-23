---
title: Union-find
level: 3
kind: procedural
minutes: 6
summary: Maintenir des groupes qui fusionnent, et savoir en temps quasi constant si deux éléments sont dans le même groupe.
seeAlso: [algo.dfs, algo.arbre-binaire]
---
## Le problème

Les trottoirs rouvrent un par un après des travaux. Après chaque réouverture : ces deux dépôts sont-ils
maintenant reliés ? Combien de secteurs reste-t-il ? Relancer un parcours à chaque question coûte O(S + A) ;
union-find répond presque en temps constant.

## La structure

Chaque groupe est un arbre ; sa racine le représente. `parent[x]` désigne le parent de x (une racine est son
propre parent).

```python
class UnionFind:
    def __init__(self, elements):
        self.parent = {e: e for e in elements}
        self.taille = {e: 1 for e in elements}

    def trouver(self, x):
        racine = x
        while self.parent[racine] != racine:
            racine = self.parent[racine]
        while self.parent[x] != racine:          # compression de chemin
            self.parent[x], x = racine, self.parent[x]
        return racine

    def unir(self, a, b):
        ra, rb = self.trouver(a), self.trouver(b)
        if ra == rb:
            return False
        if self.taille[ra] < self.taille[rb]:    # union par taille
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.taille[ra] += self.taille[rb]
        return True
```

## Les deux optimisations

- **Union par taille** : accrocher le petit arbre sous le grand ; la hauteur reste en O(log n).
- **Compression de chemin** : après une recherche, chaque nœud du chemin pointe directement vers la racine.

Ensemble, chaque opération coûte en pratique un temps constant.

## Usages

Composantes qui grandissent au fil des ajouts, détection d'un cycle dans un graphe non orienté (unir deux
sommets déjà dans le même groupe ferme un cycle), arbre couvrant minimal (Kruskal). Limite : union-find ne sait
pas **séparer** un groupe.

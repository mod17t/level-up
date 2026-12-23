---
title: L'arbre de segments
level: 3
kind: procedural
minutes: 9
summary: Un arbre binaire rangé dans un tableau, où chaque nœud résume un segment ; somme, minimum ou maximum d'une plage et mise à jour d'une case, chacune en O(log n).
seeAlso: [algo.arbre-binaire, algo.complexite, algo.analyse-amortie]
---
## Le problème

Un tableau de `n` compteurs reçoit en mélange des **mises à jour** (« la borne 12 vaut maintenant 40 ») et
des **requêtes de plage** (« la somme des bornes 100 à 4000 »).

| Méthode | Mise à jour | Requête |
|---|---|---|
| Le tableau seul | O(1) | O(n) |
| Les sommes préfixes | O(n) | O(1) |
| L'arbre de segments | O(log n) | O(log n) |

## La structure

On range un arbre binaire complet dans un tableau `arbre` de taille `2n` : les feuilles (les valeurs) en
`arbre[n] … arbre[2n - 1]`, le nœud `i` a pour enfants `2i` et `2i + 1`, et vaut leur combinaison.

```python
class ArbreSommes:
    def __init__(self, valeurs):
        self.n = n = len(valeurs)
        self.arbre = [0] * n + list(valeurs)
        for i in range(n - 1, 0, -1):
            self.arbre[i] = self.arbre[2 * i] + self.arbre[2 * i + 1]

    def modifier(self, i, valeur):
        i += self.n
        self.arbre[i] = valeur
        while i > 1:
            i //= 2
            self.arbre[i] = self.arbre[2 * i] + self.arbre[2 * i + 1]

    def somme(self, g, d):
        """Somme des valeurs d'indices g <= i < d."""
        total = 0
        g += self.n
        d += self.n
        while g < d:
            if g % 2 == 1:
                total += self.arbre[g]
                g += 1
            if d % 2 == 1:
                d -= 1
                total += self.arbre[d]
            g //= 2
            d //= 2
        return total
```

- La mise à jour remonte de la feuille à la racine : log₂(n) nœuds à recalculer.
- La requête resserre `[g, d)` niveau par niveau : un bord impair ne peut pas être couvert par son parent, on
  le prend seul et on le dépasse. Au plus deux nœuds par niveau.
- Tout est itératif : aucune récursion, donc aucune limite de profondeur.

## L'adapter

L'opération doit être **associative** : somme, minimum, maximum, PGCD, ou un couple `(minimum, indice)`. La
requête ci-dessus mélange les morceaux des deux bords dans un seul total : elle suppose aussi l'opération
**commutative** ; sinon, on garde un total par bord. Il
faut aussi son **élément neutre** pour démarrer la requête : 0 pour la somme, `inf` pour le minimum.

Le minimum d'une plage avec des mises à jour qui **augmentent** une valeur : on recalcule le parent à partir
de ses deux enfants. Écrire `min(parent, nouvelle_valeur)` ne marche que si les valeurs ne font que baisser.

## Pour aller plus loin

- **L'arbre de Fenwick** (ou arbre indexé binaire) fait la même chose pour les sommes, en moins de code,
  avec `i & -i`.
- **La propagation paresseuse** ajoute les mises à jour de toute une plage en O(log n), en retardant le travail
  sur les nœuds qu'aucune requête ne lit encore.

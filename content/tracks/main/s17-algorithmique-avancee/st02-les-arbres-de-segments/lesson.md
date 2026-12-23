## Le tableau de bord qui tombe

Les quais du centre de tri sont numérotés de `0` à `n - 1`, et `charges[i]` compte les colis du quai `i`.
L'écran reçoit en mélange deux sortes de messages :

- une **mise à jour** : « le quai 12 a maintenant 40 colis » ;
- une **requête de plage** : « combien de colis sur les quais 100 à 4000 ? ».

| Méthode | Mise à jour | Requête |
|---|---|---|
| Parcourir `charges` | O(1) | O(n) |
| Les sommes préfixes | O(n) | O(1) |
| **L'arbre de segments** | O(log n) | O(log n) |

Les **sommes préfixes** gardent `prefixe[i]`, la somme des `i` premières charges : la plage `[g, d)` vaut
`prefixe[d] - prefixe[g]`, mais changer une charge oblige à recalculer tous les préfixes qui suivent. Avec cent mille
quais et cent mille messages, les deux premières font de l'ordre de 10¹⁰ opérations, la
troisième quelques millions.

## Un arbre rangé dans un tableau

Comme le tas de la saison 8, l'arbre vit dans une liste, sans objet nœud ni pointeur :

- les `n` feuilles (les charges) sont en `arbre[n] … arbre[2n - 1]` ;
- le nœud `i` a pour enfants `2i` et `2i + 1`, et contient leur somme ;
- la racine est en `arbre[1]` (la case 0 ne sert pas).

```python
class ArbreSommes:
    def __init__(self, valeurs):
        self.n = n = len(valeurs)
        self.arbre = [0] * n + list(valeurs)
        for i in range(n - 1, 0, -1):          # les enfants avant les parents
            self.arbre[i] = self.arbre[2 * i] + self.arbre[2 * i + 1]
```

La construction est O(n). Quand `n` est une puissance de 2, chaque nœud résume un **segment** de quais : la
racine, tous ; ses enfants, les deux moitiés ; et ainsi de suite jusqu'aux feuilles. Pour les autres `n`,
quelques nœuds regroupent des quais qui ne se suivent pas, mais la requête ci-dessous n'en prend jamais un.

## Mettre à jour

```python
    def modifier(self, i, valeur):
        i += self.n                             # la feuille du quai i
        self.arbre[i] = valeur
        while i > 1:
            i //= 2                             # le parent
            self.arbre[i] = self.arbre[2 * i] + self.arbre[2 * i + 1]
```

Seuls les ancêtres de la feuille résument un segment qui la contient : log₂(n) nœuds à recalculer, chacun à
partir de **ses deux enfants**.

## Interroger une plage

On interroge sur `[g, d)` : `g` compris, `d` exclu, comme `range` et les tranches de Python.

```python
    def somme(self, g, d):
        total = 0
        g += self.n
        d += self.n
        while g < d:
            if g % 2 == 1:                      # g est un enfant droit : son parent déborde à gauche
                total += self.arbre[g]
                g += 1
            if d % 2 == 1:                      # d - 1 est un enfant gauche : son parent déborde à droite
                d -= 1
                total += self.arbre[d]
            g //= 2
            d //= 2
        return total
```

À chaque niveau, les nœuds entièrement dans la plage sont résumés par leurs parents, sauf aux bords : un bord
dont le parent déborderait est pris seul, puis on monte. Au plus deux nœuds par niveau : O(log n). Tout est
itératif : aucune limite de récursion à craindre.

## Changer d'opération

Tout ce qui précède marche avec n'importe quelle opération **associative** (l'ordre des regroupements ne
change pas le résultat) et **commutative** (l'ordre des deux termes non plus) : somme, minimum, maximum, PGCD. La
requête montrée ajoute les morceaux des deux bords dans un seul total, dans le désordre : pour une opération non
commutative (coller des chaînes, composer des fonctions), il faut deux totaux, un par bord, recollés à la fin. Il faut aussi son **élément neutre**, la valeur de
départ de la requête :

| Opération | Neutre |
|---|---|
| somme | `0` |
| minimum | `float("inf")` |
| maximum | `float("-inf")` |
| minimum avec son indice | `(float("inf"), float("inf"))` : les couples se comparent élément par élément |

Un piège : pour le minimum, on pourrait être tenté de remonter avec `parent = min(parent, valeur)`. C'est
juste tant que les valeurs ne font que **baisser** ; dès qu'une charge remonte, le parent garde l'ancien
minimum. Recalcule toujours un parent à partir de ses deux enfants.

## Pour aller plus loin

- **L'arbre de Fenwick** fait la même chose pour les sommes, en moins de code, avec l'opération sur les bits
  `i & -i` (étape 5).
- **La propagation paresseuse** applique une mise à jour à toute une plage (« ajoute 3 colis à chaque quai de
  10 à 50 ») en O(log n), en retardant le travail sur les nœuds qu'aucune requête ne lit encore.

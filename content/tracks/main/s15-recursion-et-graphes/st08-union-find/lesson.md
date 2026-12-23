## Des groupes qui fusionnent

Les trottoirs rouvrent un par un. Après chaque réouverture : combien de secteurs reste-t-il ? Le dépôt nord
est-il enfin relié au dépôt sud ? Relancer un parcours à chaque question coûte O(S + A) à chaque fois.
**Union-find** (ou ensembles disjoints) répond en un temps quasi constant, à condition de ne faire que
**fusionner** des groupes.

## La structure

Chaque groupe est un arbre, rangé dans un dict `parent` ; la **racine** représente le groupe (elle est son
propre parent).

```python
class UnionFind:
    def __init__(self, elements):
        self.parent = {e: e for e in elements}
        self.taille = {e: 1 for e in elements}
        self.groupes = len(self.parent)

    def trouver(self, x):
        racine = x
        while self.parent[racine] != racine:
            racine = self.parent[racine]
        while self.parent[x] != racine:            # compression de chemin
            self.parent[x], x = racine, self.parent[x]
        return racine

    def unir(self, a, b):
        ra, rb = self.trouver(a), self.trouver(b)
        if ra == rb:
            return False                           # déjà ensemble
        if self.taille[ra] < self.taille[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra                       # le petit sous le grand
        self.taille[ra] += self.taille[rb]
        self.groupes -= 1
        return True
```

- **Même groupe ?** `trouver(a) == trouver(b)`.
- **Nombre de groupes** : il commence au nombre d'éléments et baisse de 1 à chaque union effective.
- `unir` renvoie `False` quand les deux sont déjà ensemble : la liaison est **redondante**, elle ferme un
  cycle.

## Les deux optimisations

Sans précaution, les unions peuvent former une longue chaîne, et chaque `trouver` la remonte : O(n).

- **Union par taille** : on accroche toujours le petit arbre sous le grand. Un élément ne descend d'un niveau
  que si son groupe double au moins de taille : la hauteur reste en O(log n).
- **Compression de chemin** : après avoir trouvé la racine, on fait pointer chaque nœud du chemin directement
  vers elle. Les recherches suivantes sont immédiates.

Ensemble, elles rendent chaque opération pratiquement constante. `trouver` s'écrit en boucle : une version
récursive bute sur la limite de profondeur tant que l'arbre n'est pas encore compressé.

## Kruskal : relier au moindre coût

Plusieurs carrefours, et une liste de liaisons qu'on pourrait construire, chacune avec son coût. On veut que
tous les carrefours soient reliés, directement ou par d'autres, pour un coût total minimal. La solution n'a
jamais de cycle : on pourrait retirer une liaison du cycle sans rien déconnecter, et payer moins. C'est donc un
**arbre couvrant** (un arbre qui touche tous les carrefours), avec exactement n − 1 liaisons pour n carrefours ;
on cherche un arbre couvrant **minimal**.

L'algorithme de **Kruskal** est un glouton :

1. trier les liaisons par coût croissant ;
2. les parcourir dans cet ordre, en gardant chaque liaison qui **unit deux groupes différents**, et en sautant
   celles dont les deux bouts sont déjà reliés (elles fermeraient un cycle) ;
3. s'arrêter quand il ne reste qu'un groupe. Si la liste s'épuise avant, le réseau ne peut pas être relié.

Union-find rend l'étape 2 presque gratuite : le coût est celui du tri, O(L log L) pour L liaisons.

```text
carrefours A, B, C, D ; liaisons triées : A-B 1, B-C 2, A-C 3, C-D 4, B-D 5
A-B 1  gardée       groupes {A, B} {C} {D}
B-C 2  gardée       groupes {A, B, C} {D}
A-C 3  sautée       A et C sont déjà reliés
C-D 4  gardée       un seul groupe : coût 7, et B-D n'est même pas examinée
```

## Pourquoi le glouton est juste : la propriété de coupe

Une **coupe** partage les carrefours en deux camps. Une liaison la **traverse** si ses deux bouts sont dans
des camps différents. La propriété de coupe dit : **la liaison la moins chère qui traverse une coupe fait partie
d'un arbre couvrant minimal.**

L'idée de la preuve est un échange. Prends un arbre minimal qui ne contient pas cette liaison `e`. Ajoute-la :
elle ferme un cycle, puisque ses deux bouts étaient déjà reliés par l'arbre. Ce cycle part d'un camp, passe
dans l'autre par `e`, et doit revenir : il traverse la coupe une seconde fois, par une autre liaison `f`. Retire
`f` : tout reste relié, et le coût change de coût(e) − coût(f), qui n'est pas positif puisque `e` est la moins
chère à traverser. On obtient un arbre couvrant au moins aussi bon qui contient `e`.

Quand Kruskal garde une liaison entre deux groupes G et H, prends la coupe « G d'un côté, tout le reste de
l'autre ». Chaque liaison moins chère a déjà été examinée : soit ses deux bouts étaient déjà dans un même
groupe, soit elle a été gardée ; dans les deux cas, ses deux bouts sont maintenant dans un même groupe, et elle
ne traverse pas la coupe. La liaison gardée est donc la moins chère de
la coupe : la propriété dit qu'on ne se trompe pas en la prenant. À coût égal, l'ordre importe peu : on obtient
un autre arbre de même coût.

## La limite

Union-find ne sait pas **séparer** un groupe. Si un trottoir se ferme, il faut reconstruire les groupes (ou
recalculer les secteurs par un parcours).

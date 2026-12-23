---
title: Le trie
level: 3
kind: procedural
minutes: 7
summary: Un arbre où chaque arête porte un caractère et chaque chemin depuis la racine épelle un préfixe ; recherche, insertion et comptage par préfixe en O(longueur du mot).
seeAlso: [algo.table-de-hachage, algo.dfs, algo.chaines]
---
## L'idée

Un **trie** (de *retrieval*, prononcé comme *try*) range des mots en partageant leurs préfixes. Chaque nœud a
au plus un enfant par caractère ; un drapeau marque les nœuds où un mot se termine.

```python
class Trie:
    def __init__(self):
        self.racine = {"enfants": {}, "fin": False, "passages": 0}

    def ajouter(self, mot):
        noeud = self.racine
        noeud["passages"] += 1
        for c in mot:
            noeud = noeud["enfants"].setdefault(c, {"enfants": {}, "fin": False, "passages": 0})
            noeud["passages"] += 1
        noeud["fin"] = True

    def noeud(self, prefixe):
        noeud = self.racine
        for c in prefixe:
            noeud = noeud["enfants"].get(c)
            if noeud is None:
                return None
        return noeud
```

- Chercher un mot ou un préfixe coûte O(longueur), quel que soit le nombre de mots rangés.
- Le compteur `passages` donne le nombre de mots qui commencent par un préfixe, sans les parcourir.

## Ce qu'il fait mieux qu'un dict

Un `set` de mots répond à « ce mot existe-t-il ? » aussi vite. Le trie gagne sur les questions de
**préfixe** :

- l'autocomplétion : tous les mots qui commencent par `RUE D` ;
- le plus long préfixe connu d'un code (le routage) : on descend tant qu'on peut, en retenant la dernière
  fin de mot rencontrée ;
- compter les mots d'un préfixe.

## Parcourir sans récursion

Pour lister les mots sous un nœud dans l'ordre alphabétique, un parcours en profondeur avec une **pile
explicite** : on empile les enfants triés **à l'envers**, pour que le plus petit sorte en premier. Les mots
peuvent être longs, une récursion par caractère risquerait d'épuiser la pile.

## Le coût

En mémoire, un nœud par caractère distinct de préfixe : beaucoup de petits dicts. Pour des millions de mots,
on compresse les chaînes de nœuds à un seul enfant (arbre radix).

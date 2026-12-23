## Ce qui sert des étapes et saisons précédentes

Un dict trouve une clé en O(1) en moyenne (saison 8) ; un parcours en profondeur se fait avec une pile
explicite quand la récursion serait trop profonde (saison 15) ; et l'étape 1 t'a appris à compter le travail
**total** d'une boucle imbriquée. Les trois servent ici.

## Le trie

Les opérateurs tapent `RUE DE` et attendent toutes les adresses connues qui commencent ainsi. Un `set`
d'adresses dit vite si une adresse existe, mais pour un préfixe il faudrait toutes les parcourir.

Un **trie** range les mots en partageant leurs préfixes : chaque nœud a au plus un enfant par caractère, et
chaque chemin depuis la racine épelle un préfixe.

```python
class Trie:
    def __init__(self):
        self.racine = self._noeud()

    @staticmethod
    def _noeud():
        return {"enfants": {}, "fin": False, "passages": 0}

    def ajouter(self, mot):
        noeud = self.racine
        noeud["passages"] += 1
        for c in mot:
            if c not in noeud["enfants"]:
                noeud["enfants"][c] = self._noeud()
            noeud = noeud["enfants"][c]
            noeud["passages"] += 1
        noeud["fin"] = True

    def descendre(self, prefixe):
        """Le nœud qui épelle ce préfixe, ou None."""
        noeud = self.racine
        for c in prefixe:
            noeud = noeud["enfants"].get(c)
            if noeud is None:
                return None
        return noeud
```

- `ajouter` et `descendre` coûtent O(longueur du mot), qu'il y ait dix mots ou dix millions.
- `fin` distingue `GAR`, mot rangé, de `GAR` simple préfixe de `GARE`.
- `passages` compte les mots qui passent par un nœud : le nombre de mots d'un préfixe se lit directement.

Pour lister les mots sous un nœud, on le parcourt en profondeur. Les mots peuvent être longs : une pile
explicite plutôt qu'une récursion par caractère.

## Chercher un motif : la recherche naïve

Chercher `motif` (longueur `m`) dans `texte` (longueur `n`) en comparant à chaque position coûte O(n × m) dans
le pire cas. Sur un journal plein de répétitions (`aaaa…a`) et un motif comme `aaa…ab`, chaque comparaison
avance presque jusqu'au bout avant d'échouer.

## Les bords et la fonction préfixe

Un **bord** d'une chaîne est un préfixe propre (plus court que la chaîne) qui en est aussi suffixe : `aba`
est un bord de `abacaba`. La **fonction préfixe** donne, pour chaque position `i`, la longueur `pi[i]` du plus
long bord de `s[:i + 1]` :

```python
def fonction_prefixe(s):
    pi = [0] * len(s)
    k = 0                                   # longueur du bord courant
    for i in range(1, len(s)):
        while k > 0 and s[i] != s[k]:
            k = pi[k - 1]                   # essayer le bord du bord
        if s[i] == s[k]:
            k += 1
        pi[i] = k
    return pi
```

Si `s[i]` prolonge le bord courant, il grandit de 1. Sinon, le prochain candidat est le plus long bord de ce
bord, `pi[k - 1]`, déjà calculé. On ne recule jamais dans la chaîne.

Le `while` a l'air coûteux. Mais `k` augmente d'au plus 1 par tour de `for`, ne devient jamais négatif, et
chaque tour du `while` le fait baisser : sur toute la chaîne, le `while` fait au plus `n` tours. **O(n)**,
par l'argument d'agrégat de l'étape 1.

## Knuth-Morris-Pratt

Calcule `pi` sur `motif + "\0" + texte`, avec un séparateur qui n'apparaît dans aucun des deux. Aucun bord ne
peut traverser le séparateur, donc `pi` ne dépasse jamais `m` ; chaque position où il vaut exactement `m`
termine une occurrence du motif. Total : O(n + m), occurrences qui se chevauchent comprises.

La fonction préfixe dit aussi d'autres choses sur une chaîne : ses bords successifs (le plus long, puis le
bord de ce bord…), et sa **période**, le plus petit décalage `p ≥ 1` qui fait coïncider la chaîne avec
elle-même là où les deux copies se recouvrent. Décaler une chaîne de longueur `n` de `p` positions la fait
coïncider avec elle-même exactement quand ses `n − p` premiers caractères sont aussi ses `n − p` derniers,
c'est-à-dire quand il existe un bord de longueur `n − p`. Le plus petit décalage correspond donc au plus long
bord : la période vaut `n − pi[n − 1]`. Pour `"abcabca"` (n = 7), le plus long bord est `"abca"` (4) : la
période vaut 3.

## Le hachage roulant

Autre approche (Rabin-Karp) : associer à chaque fenêtre de longueur `m` un nombre, comme si la fenêtre était
écrite en base `B`, modulo un grand nombre premier `M`. Passer à la fenêtre suivante retire le caractère qui
sort et ajoute celui qui entre, en O(1) :

```python
h = ((h - ord(sortant) * puissance) * B + ord(entrant)) % M      # puissance = B ** (m - 1) % M
```

Deux hachages différents prouvent que les fenêtres diffèrent. Deux hachages égaux ne prouvent rien : ce peut
être une **collision**. On vérifie en comparant les chaînes (rare si `M` est grand), ou on combine deux
hachages de modules différents. Le hachage roulant brille quand on compare beaucoup de fenêtres **entre
elles**, par exemple pour la plus longue portion qui apparaît deux fois.

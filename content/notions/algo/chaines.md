---
title: Chercher un motif dans un texte
level: 3
kind: procedural
minutes: 9
summary: La fonction préfixe de KMP trouve toutes les occurrences d'un motif en O(n + m) sans jamais relire le texte ; le hachage roulant compare des fenêtres en O(1) chacune.
seeAlso: [algo.trie, algo.hashing, algo.analyse-amortie]
---
## La recherche naïve

Comparer le motif (longueur `m`) à chaque position du texte (longueur `n`) coûte O(n × m) dans le pire cas :
chercher `aaaab` dans `aaaa…a`, chaque comparaison avance presque jusqu'au bout avant d'échouer.

## La fonction préfixe

Pour une chaîne `s`, `pi[i]` est la longueur du plus long **bord** de `s[:i + 1]` : un préfixe propre qui est
aussi suffixe. Pour `abacab`, `pi = [0, 0, 1, 0, 1, 2]`.

```python
def fonction_prefixe(s):
    pi = [0] * len(s)
    k = 0
    for i in range(1, len(s)):
        while k > 0 and s[i] != s[k]:
            k = pi[k - 1]
        if s[i] == s[k]:
            k += 1
        pi[i] = k
    return pi
```

Quand le caractère suivant ne prolonge pas le bord courant, on essaie le bord du bord, `pi[k - 1]`, sans
reculer dans le texte. Le `while` semble coûteux, mais `k` augmente d'au plus 1 par tour de `for` et chaque
tour du `while` le fait baisser : O(n) au total (un argument d'agrégat).

## Knuth-Morris-Pratt

On calcule `pi` sur `motif + "\0" + texte` (avec un séparateur absent des deux) : chaque position où
`pi` vaut `m` termine une occurrence. Ou bien on garde `pi` du motif seul et on fait avancer `k` sur le
texte. Dans les deux cas : O(n + m), occurrences qui se chevauchent comprises.

Le bord de la chaîne entière donne aussi sa **période** : `s` se répète avec la période `n - pi[n - 1]`.

## Le hachage roulant (Rabin-Karp)

On associe à chaque fenêtre de longueur `m` un nombre, calculé comme un nombre en base `B` modulo un grand
premier `M`. Passer à la fenêtre suivante retire le premier caractère et ajoute le suivant en O(1) :

```python
h = (h - ord(sortant) * B ** (m - 1)) * B + ord(entrant)   # le tout modulo M
```

Deux fenêtres de hachages différents sont différentes. Deux hachages égaux peuvent être une **collision** :
on vérifie en comparant les chaînes, ou on accepte une probabilité d'erreur infime avec deux modules. Le
hachage roulant brille quand on compare beaucoup de fenêtres entre elles (la plus longue sous-chaîne
répétée, avec une recherche binaire sur la longueur).

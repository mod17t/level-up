## Sous-séquence ou portion

Deux robots ont traversé ces carrefours :

```python
a = ["gare", "parc", "ecole", "port", "marche", "mairie"]
b = ["parc", "gare", "port", "mairie", "ecole"]
```

- Une **sous-séquence** garde l'ordre, mais pas forcément la contiguïté : `["parc", "port", "mairie"]` est une
  sous-séquence des deux tournées.
- Une **portion** (sous-chaîne) est contiguë : `["port", "marche"]` est une portion de `a`, pas de `b`.

Il y a 2ⁿ sous-séquences d'une suite de `n` éléments : on ne les essaie pas toutes.

## La plus longue sous-séquence commune

`lcs[i][j]` : la longueur de la plus longue sous-séquence commune aux `i` premiers éléments de `a` et aux `j`
premiers de `b`. On regarde les deux derniers éléments, `a[i - 1]` et `b[j - 1]` :

- s'ils sont **égaux**, on les apparie : `lcs[i][j] = lcs[i - 1][j - 1] + 1` ;
- sinon, ils ne peuvent pas être appariés ensemble ; la meilleure sous-séquence commune ignore au moins l'un
  des deux : `lcs[i][j] = max(lcs[i - 1][j], lcs[i][j - 1])`.

La ligne 0 et la colonne 0 valent 0 (une suite vide n'a rien en commun). Chaque case lit le haut, la gauche
et la diagonale : on remplit ligne par ligne, de gauche à droite. Coût : O(n × m).

Pour retrouver la sous-séquence, on remonte depuis `lcs[n][m]` : si les éléments sont égaux, on note
l'élément et on part en diagonale ; sinon, on va vers la voisine (haut ou gauche) qui a la même valeur. Les
éléments sortent à l'envers.

## La plus longue portion commune

Même table, une seule différence : quand les éléments diffèrent, la portion contiguë est **interrompue**.

- égaux : `portion[i][j] = portion[i - 1][j - 1] + 1` ;
- différents : `portion[i][j] = 0`.

Ici `portion[i][j]` est la longueur de la portion commune qui **se termine** en `a[i - 1]` et `b[j - 1]` ; la
réponse est le **maximum** de toute la table, et l'endroit où il se trouve donne la fin de la portion.

## La plus longue sous-séquence croissante

Une seule suite cette fois : les relevés de charge d'une batterie. On cherche la plus longue suite de relevés
strictement croissants, pas forcément consécutifs.

`fin[i]` : la longueur de la plus longue sous-séquence croissante qui **se termine par l'élément `i`**.

```python
def plus_longue_croissante(suite):
    fin = [1] * len(suite)
    for i in range(len(suite)):
        for j in range(i):
            if suite[j] < suite[i] and fin[j] + 1 > fin[i]:
                fin[i] = fin[j] + 1
    return max(fin, default=0)
```

Pourquoi « se termine par » ? Pour prolonger une sous-séquence par `suite[i]`, il faut connaître son
**dernier élément** : c'est lui qui doit être plus petit. Définir l'état par la fin rend la récurrence
possible. La réponse n'est pas `fin[-1]`, mais le maximum : la meilleure sous-séquence peut finir n'importe où.

Pour la reconstruire, on retient pour chaque `i` l'indice `j` qui a donné le meilleur `fin[i]` (son
**précédent**, ou `None`). On part de l'indice du maximum et l'on suit les précédents.

Coût : O(n²). Une méthode en O(n log n) existe : elle garde, pour chaque longueur, la plus petite fin possible
et y cherche par dichotomie. Elle sert au-delà de quelques dizaines de milliers d'éléments.

## Le même schéma

Ces trois problèmes suivent le même chemin : choisir ce que représente une case (souvent « ce qui se termine
ici »), regarder le dernier élément, écrire les cas, puis remonter. Il resservira pour la distance d'édition.

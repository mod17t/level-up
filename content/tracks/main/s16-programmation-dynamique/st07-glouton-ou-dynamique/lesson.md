## Le plus grand d'abord

Les bornes de Volta acceptent des jetons de 1, 4 et 6 crédits. Pour payer 8 crédits avec le moins de jetons,
la règle naturelle prend toujours le plus gros jeton qui passe :

```python
def jetons_glouton(montant, valeurs):
    nombre = 0
    for valeur in sorted(valeurs, reverse=True):
        nombre += montant // valeur
        montant %= valeur
    return nombre if montant == 0 else None
```

Elle donne 6 + 1 + 1, trois jetons, alors que 4 + 4 en fait deux. Prendre 6 semblait le meilleur choix, mais il
a fermé une porte : il ne reste que 2, que seuls des jetons de 1 peuvent payer.

Un algorithme **glouton** construit sa solution étape par étape, en prenant à chaque fois le choix localement
le meilleur, et ne revient jamais dessus. Il est simple et rapide, souvent un tri puis un parcours en
O(n log n). Mais il n'est juste que si ce choix ne ferme jamais de porte, et cela se **prouve**.

## La table, elle, ne se trompe pas

`minimum[m]` : le plus petit nombre de jetons pour payer exactement `m`. Le dernier jeton utilisé est l'un des
jetons disponibles :

```python
minimum = [0] + [None] * montant
for m in range(1, montant + 1):
    for valeur in valeurs:
        if valeur <= m and minimum[m - valeur] is not None:
            if minimum[m] is None or minimum[m - valeur] + 1 < minimum[m]:
                minimum[m] = minimum[m - valeur] + 1
```

O(montant × nombre de valeurs), juste pour toutes les valeurs de jetons. Avec les pièces en euros (1, 2, 5,
10…), le glouton se trouve être optimal ; avec des valeurs quelconques, non.

## Quand le glouton est juste : les missions

La nuit, des missions `(début, fin)` se chevauchent ; un robot n'en fait qu'une à la fois. Pour en garder **le
plus possible**, on trie par **heure de fin** et l'on prend chaque mission compatible avec la dernière
retenue.

Pourquoi c'est optimal ? **L'argument d'échange** : prenons une solution optimale quelconque. Sa première
mission finit au plus tôt aussi tard que celle du glouton (le glouton a pris la mission qui finit le plus tôt).
On peut l'échanger contre celle du glouton : la suite reste compatible, et le nombre de missions ne change pas.
On recommence avec la suite. La solution du glouton a donc autant de missions qu'une solution optimale.

D'autres règles qui semblent raisonnables échouent : trier par heure de début (une mission longue bloque tout),
ou par durée (une mission courte peut en chevaucher deux qui, ensemble, valaient mieux).

## Quand il ne l'est plus : les missions rentables

Si chaque mission rapporte une **valeur**, finir tôt ne suffit plus : une seule mission qui rapporte 100 vaut
mieux que trois qui rapportent 10. On combine alors un tri et une récurrence. Missions triées par heure de fin ;
`meilleur[i]` est la meilleure valeur avec les `i` premières :

- sans la mission `i` : `meilleur[i - 1]` ;
- avec : sa valeur + `meilleur[k]`, où `k` est le nombre de missions qui finissent avant son début.

Comme les fins sont triées, `k` se trouve par recherche binaire (`bisect_right` du module `bisect`) : O(n log n)
au total. Le tri vient du glouton, la décision de la programmation dynamique.

## Décider

1. Cherche un **contre-exemple** sur de petits cas, à la main ou par programme. Un seul suffit à écarter le
   glouton.
2. Sans contre-exemple, cherche une **preuve** : un argument d'échange, ou une propriété qui garantit que le
   choix local fait partie d'une solution optimale.
3. Dans le doute, écris la version exhaustive (ou dynamique) et compare-les sur des milliers de cas aléatoires
   minuscules. C'est ce que font les tests cachés de cette saison.

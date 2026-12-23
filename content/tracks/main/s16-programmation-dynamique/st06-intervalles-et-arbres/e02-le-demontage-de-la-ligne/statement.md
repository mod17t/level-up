## Ticket VOL-1462 · Le démontage de la ligne

Une ancienne ligne de bornes de recharge est démontée, une borne à la fois. Chaque borne a une valeur, un
entier strictement positif. Démonter une borne rapporte, en pièces récupérées, le **produit** de sa valeur par
celles de ses deux voisines **encore en place** ; une voisine absente (au bout de la ligne, ou déjà démontée
jusqu'au bout) compte pour `1`. Les bornes restantes se resserrent : après un démontage, les deux voisines de la
borne retirée deviennent voisines.

Écris **`demontage(valeurs)`**, qui renvoie `(gain, ordre)` : le plus grand gain total possible en démontant
toutes les bornes, et un ordre qui l'atteint, sous la forme de la liste des **positions d'origine** (de `0` à
`n - 1`) dans l'ordre des démontages. S'il y a plusieurs ordres optimaux, n'importe lequel convient.

```python
demontage([3, 1, 5, 8])   # (167, [1, 2, 0, 3]) : 3·1·5 + 3·5·8 + 1·3·8 + 1·8·1
demontage([7])            # (7, [0])
demontage([])             # (0, [])
```

La ligne compte jusqu'à 300 bornes, de valeurs jusqu'à 100. Essayer tous les ordres est hors de question
(300! ordres), et démonter toujours la borne la moins précieuse ne donne pas le meilleur gain. La liste reçue
ne doit pas être modifiée, et rien ne doit être récursif.

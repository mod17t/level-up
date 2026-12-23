## Exemple commenté : un glouton qui échoue, un glouton qui réussit

```python
def jetons_glouton(montant, valeurs):
    nombre = 0
    for valeur in sorted(valeurs, reverse=True):
        nombre += montant // valeur
        montant %= valeur
    return nombre if montant == 0 else None


def missions_gloutonnes(missions):
    gardees, fin_courante = [], None
    for debut, fin in sorted(missions, key=lambda m: m[1]):
        if fin_courante is None or debut >= fin_courante:
            gardees.append((debut, fin))
            fin_courante = fin
    return gardees


print(jetons_glouton(8, [1, 4, 6]))                          # 3, alors que 4 + 4 en fait 2
print(missions_gloutonnes([(1, 10), (2, 4), (5, 7), (8, 9)]))  # [(2, 4), (5, 7), (8, 9)]
```

1. `jetons_glouton` prend toujours le plus gros jeton : 6, puis 1 et 1. Le choix de 6 laisse 2, qu'aucun jeton
   de 4 ne peut payer. La solution 4 + 4 n'est jamais envisagée : le glouton ne revient pas en arrière.
2. `missions_gloutonnes` trie par heure de **fin** et garde chaque mission qui commence après la fin de la
   dernière gardée. La mission (1, 10) commence la première mais finit tard : elle aurait bloqué les trois
   autres.
3. Le second glouton est prouvé optimal par un argument d'échange : la première mission d'une solution
   optimale peut toujours être remplacée par celle qui finit le plus tôt, sans rien perdre.

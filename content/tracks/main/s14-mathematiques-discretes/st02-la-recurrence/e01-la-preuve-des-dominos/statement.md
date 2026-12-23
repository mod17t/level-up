## Exemple commenté : une preuve devenue programme

**Énoncé.** Toute durée n ≥ 8 se compose de blocs de 3 et de 5 minutes.

**Preuve par récurrence forte.** Bases : 8 = 3 + 5, 9 = 3 + 3 + 3, 10 = 5 + 5. Hérédité : soit n ≥ 11, et
supposons l'énoncé vrai pour toutes les durées de 8 à n − 1. Alors n − 3 ≥ 8 se compose de blocs de 3 et 5 ;
on y ajoute un bloc de 3.

```python
def recharge(n):
    """(a, b) avec 3a + 5b = n, pour n >= 8 : la preuve, mot pour mot."""
    if n == 8:
        return (1, 1)
    if n == 9:
        return (3, 0)
    if n == 10:
        return (0, 2)
    a, b = recharge(n - 3)      # l'hypothèse de récurrence, pour n - 3
    return (a + 1, b)           # l'hérédité : un bloc de 3 de plus


print(recharge(8), recharge(14), recharge(31))   # (1, 1) (3, 1) (7, 2)
```

- Les trois `if` sont les **trois bases** : l'hérédité recule de 3, il faut trois durées consécutives pour que
  chaque n ≥ 8 en descende.
- L'appel `recharge(n - 3)` **est** l'hypothèse de récurrence : on fait confiance à la fonction pour un cas plus
  petit, exactement comme la preuve fait confiance à P(n − 3).
- La terminaison vient de la même preuve : n diminue de 3 à chaque appel et finit dans {8, 9, 10}.
- La profondeur vaut environ n / 3 : la preuve vaut pour tout n, le programme s'arrête vers 3 000 minutes.

**Récurrence structurelle.** Dans un arbre binaire où chaque nœud a 0 ou 2 enfants, il y a une feuille de plus
que de nœuds internes : vrai pour une feuille seule, et conservé quand on réunit deux tels arbres sous un nœud.

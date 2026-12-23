## Essayer, et revenir

Remplir une soute de 10 kg exactement avec des colis de 2, 3, 5 et 7 kg : on peut énumérer tous les
sous-ensembles (2ⁿ), mais une méthode plus fine construit les solutions **un choix à la fois**, et revient en
arrière dès qu'un choix mène à une impasse. C'est le **backtracking**.

```python
def combinaisons(poids, capacite):
    resultats, choisis = [], []

    def explorer(i, reste):
        if reste == 0:
            resultats.append(list(choisis))
            return
        for j in range(i, len(poids)):
            if poids[j] <= reste:
                choisis.append(poids[j])            # choisir
                explorer(j + 1, reste - poids[j])   # explorer
                choisis.pop()                       # annuler

    explorer(0, capacite)
    return resultats


combinaisons([2, 3, 5, 7], 10)  # [[2, 3, 5], [3, 7]]
```

## L'arbre des choix

Chaque appel est un nœud : l'état partiel (`choisis`, `reste`) et les choix encore possibles. La récursion le
parcourt en profondeur. Arrivé à une feuille (solution ou impasse), on remonte, on **annule** le dernier choix,
et on essaie le suivant.

## Les trois questions

1. **L'état partiel** : ce qu'on a déjà décidé (les colis choisis, la place restante).
2. **Les choix** : ce qu'on peut ajouter à partir de cet état. Pour des **combinaisons**, seulement les
   éléments suivants (`j + 1`) : sinon {2, 3} et {3, 2} sont produits tous les deux. Pour des **permutations**
   (des ordres de passage), tous les éléments restants.
3. **L'arrêt** : une solution complète (l'enregistrer, en **copie**) ou une impasse (revenir).

## Élaguer

L'arbre complet est énorme : 2ⁿ sous-ensembles, n! ordres. L'élagage coupe une branche dès qu'on sait qu'elle
n'aboutira pas : un colis trop lourd pour la place restante, un robot incompatible avec un créneau, un coût
déjà supérieur à la meilleure solution trouvée. Vérifier une contrainte **au moment du choix** évite d'explorer
tous les prolongements d'un début déjà impossible.

Si les poids sont triés par ordre croissant, le premier colis trop lourd rend aussi trop lourds tous les
suivants : `break` au lieu de passer au suivant.

## Les pièges

- `resultats.append(choisis)` : toutes les entrées sont la même liste, vide à la fin.
- Oublier `pop` : le choix déborde sur les branches suivantes.
- Modifier une structure partagée (un ensemble de créneaux pris) sans la restaurer en remontant.
- La profondeur de récursion est le nombre de choix successifs (quelques dizaines au plus) : la limite de
  Python n'est pas un problème ici.

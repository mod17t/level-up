---
title: Le backtracking
level: 3
kind: procedural
minutes: 7
summary: Construire une solution choix par choix, revenir en arrière dès qu'un choix mène à une impasse, et élaguer les branches qui ne peuvent pas aboutir.
seeAlso: [algo.recursion]
---
## Choisir, explorer, annuler

Le backtracking explore toutes les solutions en les construisant **un choix à la fois** :

```python
def combinaisons(poids, capacite):
    resultats, choisis = [], []

    def explorer(i, reste):
        if reste == 0:
            resultats.append(list(choisis))  # une copie : choisis va encore changer
            return
        for j in range(i, len(poids)):
            if poids[j] > reste:
                continue                     # élagage : ce choix ne peut pas aboutir
            choisis.append(poids[j])         # choisir
            explorer(j + 1, reste - poids[j])  # explorer
            choisis.pop()                    # annuler

    explorer(0, capacite)
    return resultats
```

## Les trois questions

1. **Quel est l'état partiel ?** (les colis déjà choisis, la place restante)
2. **Quels sont les choix possibles à partir de cet état ?** (les colis suivants, pour ne pas compter deux fois
   la même combinaison dans un autre ordre)
3. **Quand s'arrêter ?** Une solution complète (on l'enregistre), ou une impasse (on revient).

## Élaguer

Le nombre de branches explose (2ⁿ sous-ensembles, n! ordres). L'élagage coupe une branche dès qu'on sait
qu'elle ne peut pas aboutir : place dépassée, contrainte violée, coût déjà supérieur à la meilleure solution
connue. Trier les données d'abord permet souvent de couper plus tôt (`break` au lieu de `continue` quand tous
les suivants sont plus lourds).

## Les pièges

- Enregistrer `choisis` au lieu d'une copie : toutes les solutions finissent vides.
- Oublier d'annuler le choix : l'état déborde sur la branche suivante.
- Explorer les permutations quand on veut des combinaisons : chaque solution apparaît plusieurs fois.

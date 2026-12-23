## Pourquoi c'est important

Réservations de salles, plannings d'équipes, plages horaires de caméras : les **intervalles** sont partout. Comparer
chaque intervalle à tous les autres coûte O(n²). En **triant d'abord**, un seul passage suffit.

## Quand deux plages se chevauchent-elles ?

Prenons deux réservations de salle, `[début, fin)` : le début est inclus, la fin exclue.

```text
A : [10, 12)   ██████
B : [11, 14)       ████████     chevauchement de 11 à 12
C : [12, 13)         ████       touche A sans la chevaucher
```

Deux plages `[s1, e1)` et `[s2, e2)` se chevauchent si et seulement si **`s1 < e2` et `s2 < e1`**. Avec des fins
exclues, des plages qui se touchent (`e1 = s2`) ne se chevauchent pas : c'est pour ça que la comparaison est
stricte.

Dessine toujours les plages sur un axe : c'est le moyen le plus sûr de ne pas se tromper de borne.

## Trier puis balayer

1. Trie les plages par **début** croissant : O(n log n).
2. Parcours-les dans l'ordre en retenant la plage qui **finit le plus tard** parmi celles déjà vues.
3. Si la plage courante commence avant cette fin, elle chevauche au moins une plage précédente.

Pourquoi retenir la fin la plus tardive, et pas seulement la plage précédente ? Parce qu'une longue plage peut
chevaucher plusieurs plages qui la suivent :

```text
[8, 18)  ████████████████████
[9, 10)   ██                  chevauche [8, 18)
[12, 13)     ██               chevauche [8, 18), pas [9, 10)
```

## Signaler les deux côtés

Quand un chevauchement est trouvé, **les deux** plages sont concernées : la courante, et celle qui porte la fin la
plus tardive. Un tableau associatif évite de signaler deux fois la même.

## Le coût

Tri O(n log n) + un passage O(n) = **O(n log n)**. Pour 50 000 plages : environ 800 000 opérations au lieu de plus
d'un milliard.

## La fin de la saison

Cette étape referme la saison. Le bilan qui suit mélange toutes ses étapes avec les saisons 1 à 3 : fais-le de
mémoire, avant le ticket. Pour le ticket, applique la méthode de l'étape 5 avant d'écrire la moindre ligne : que
sait-on, à chaque tour du balayage, de toutes les règles déjà vues ? Si tu sais le dire en une phrase, ton code a de
bonnes chances d'être juste pour toutes les caméras, pas seulement pour les exemples.

## Ticket VOL-1443 · La tournée fusionnée

Une tournée est une liste de noms de carrefours. Dans `tournees.py`, `table_commune` et `parcours_commun`
(une plus longue sous-séquence commune) sont écrites. Complète :

- **`portion_commune(a, b)`** : la plus longue portion **contiguë** commune aux deux tournées, sous forme de
  liste ; s'il y en a plusieurs de même longueur, celle qui commence le plus tôt dans `a`. Liste vide si
  elles n'ont aucun carrefour en commun.
- **`tournee_fusionnee(a, b)`** : une tournée la plus courte possible qui contient `a` et `b` comme
  sous-séquences (on peut retirer des carrefours de la fusion pour retrouver `a`, ou pour retrouver `b`). Si
  plusieurs fusions ont la longueur minimale, n'importe laquelle convient.

Les tournées comptent jusqu'à 300 carrefours. Les listes reçues ne doivent pas être modifiées.

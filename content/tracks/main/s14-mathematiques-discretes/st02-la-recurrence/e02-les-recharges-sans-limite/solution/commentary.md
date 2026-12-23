- **`decomposer`** : 3a + 5b = n impose que 5b ait le même reste que n modulo 3. Comme 5 ≡ 2 (mod 3), b = 0, 2
  ou 1 suffit selon que ce reste vaut 0, 1 ou 2 ; le reste de la durée se remplit de blocs de 3. Si ce b minimal
  dépasse déjà n, aucune décomposition n'existe (1, 2, 4, 7). Trois opérations, quel que soit n.
- C'est la preuve par récurrence forte « déroulée » : descendre de 3 en 3 jusqu'à une base revient à calculer
  le reste de n modulo 3.
- **`montants_impossibles`** : une durée est possible si on peut lui retirer un bloc et tomber sur une durée
  possible (tableau de booléens). Dès que `min(a, b)` durées consécutives sont possibles, toutes les suivantes le
  sont, par récurrence forte avec ces durées pour bases : on peut s'arrêter.
- Si `pgcd(a, b) = d > 1`, toute somme de blocs est multiple de d : les durées non multiples sont toutes
  impossibles. Si `d = 1`, la plus grande durée impossible vaut `ab − a − b` (théorème de Sylvester), donc la
  boucle s'arrête vers `ab`.

## Ticket VOL-1523 · Le quai le moins chargé

Quand un camion arrive, le tableau de bord doit lui indiquer le quai le moins chargé de sa zone, puis
enregistrer les colis déchargés. Dans `quais.py`, la classe `Quais` garde deux arbres de segments : `sommes`
pour les totaux, déjà interrogé par `total`, et `minis`, dont chaque nœud est un couple
`(charge, numéro de quai)`. Le constructeur, `charge` et `total` sont écrits. Complète :

- **`charger(quai, colis)`** : ajoute `colis` à la charge du quai (un nombre négatif retire des colis).
  `ValueError` si la charge deviendrait négative ; dans ce cas, rien ne change.
- **`moins_charge(g, d)`** : le numéro du quai le moins chargé parmi `g <= quai < d` ; à charge égale, le plus
  petit numéro. `ValueError` si la plage est vide.

Il peut y avoir des dizaines de milliers de quais et autant d'opérations : chacune doit rester en O(log n).

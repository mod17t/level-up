- Les deux fonctions gardent la structure de la plus longue sous-séquence croissante : une valeur par relevé
  pour la meilleure phase **qui se termine** par lui, et un précédent.
- `recharge_lente` ne change que la condition de prolongement : la hausse doit être strictement positive et
  au plus `ecart_max`.
- `recharge_la_plus_forte` change ce qu'on optimise : la case part de la valeur du relevé seul (une phase d'un
  relevé), et prolonger ajoute la valeur au lieu de 1.
- `remonter` est partagée : elle suit les précédents depuis le meilleur indice, puis retourne la liste.
- O(n²) : un demi-million de comparaisons pour 1000 relevés.

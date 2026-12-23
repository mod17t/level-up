- Deux structures, chacune pour sa question : un **trie** des préfixes de règles, et deux **arbres de
  segments** sur les charges (totaux, et couples `(charge, quai)` pour le moins chargé).
- `plage` descend le long du code en retenant la dernière règle rencontrée : le plus long préfixe connu, en
  O(longueur du code), quel que soit le nombre de règles. La règle du préfixe vide est à la racine.
- `retirer_regle` efface la règle puis élague les nœuds devenus vides, du bas vers le haut : le trie ne garde
  que ce qui mène à une règle.
- `affecter` : la plage, puis le minimum de `(charge, quai)` sur `[g, d)` (le plus petit numéro gagne à charge
  égale), puis la mise à jour des deux arbres. O(longueur du code + log n).
- Chaque refus est vérifié avant toute écriture : une règle invalide ne remplace rien, un retrait impossible
  ne touche à aucune charge.
- Les versions naïves (parcourir toutes les règles pour le préfixe, tous les quais de la plage pour le
  minimum) font des centaines de millions d'opérations sur une nuit ; ici, quelques millions.

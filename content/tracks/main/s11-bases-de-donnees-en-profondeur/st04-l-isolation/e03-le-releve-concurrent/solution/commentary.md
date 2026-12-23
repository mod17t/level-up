- La vérification de version et l'écriture tiennent dans un seul `UPDATE` : aucune écriture ne peut se glisser
  entre les deux.
- `rowCount() === 0` a deux causes : la version a changé, ou la ligne a disparu. Recharger tranche entre les
  deux, et `load` lève déjà la bonne exception pour la seconde.
- Une ligne réécrite avec les mêmes valeurs compte quand même : la version change toujours, et MySQL, qui ne
  compte que les lignes réellement modifiées, en voit bien une.
- `update` recharge à chaque essai : la modification est réappliquée sur l'état actuel, pas sur l'ancien.
- La boucle relance la dernière `StaleVehicle` après le dernier essai, au lieu d'en fabriquer une nouvelle.

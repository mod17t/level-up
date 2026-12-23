- Quatre `new Suivi` dans le code, donc quatre nœuds : 3000 et 2900, puis 3100, puis 3050. Lire trois éléments dans
  `mardi` ne veut pas dire que trois nœuds lui appartiennent.
- `mardi.suite() == lundi` est vrai : on a passé l'objet `lundi` lui-même au constructeur, Java ne copie rien.
- Remplacer 2900 demande un nœud 2800. Le nœud 3000 pointait vers 2900 : comme on ne peut pas changer sa suite, il en
  faut un autre, qui pointe vers 2800. De même pour 3100. Trois nœuds, et l'ancienne version reste intacte.
- Avec des nœuds modifiables, une seule écriture change toutes les listes qui passent par le nœud, quel que soit
  l'ordre de création. C'est le bogue de l'étape 3, en plus discret : le partage n'est sûr **que** parce que les nœuds
  sont immuables.

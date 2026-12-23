- `suggestions` descend jusqu'au nœud du préfixe, puis le parcourt en profondeur avec une pile. Les enfants
  sont empilés dans l'ordre **inverse** du tri : le plus petit caractère sort le premier, et un mot sort
  toujours avant les mots plus longs qui le prolongent, comme dans l'ordre de tri des chaînes.
- Le parcours s'arrête dès que `k` adresses sont trouvées : on ne visite que les branches qui mènent aux
  premières adresses, quelle que soit la taille de l'annuaire.
- `retirer` vérifie d'abord que l'adresse est rangée (pas un simple préfixe) : un refus ne touche à rien.
- En redescendant, chaque compteur perd 1 ; le premier nœud qui tombe à 0 ne mène plus à aucune adresse, et
  tout ce qui est en dessous non plus : on le détache de son parent et on s'arrête.
- Tout est itératif : une adresse de cinquante mille caractères ne pose aucun problème de pile.

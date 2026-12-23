## Ticket VOL-1553 · L'équipe de nuit

Chaque nuit, une mission exige une liste de droits ; il faut y envoyer le moins de robots possible, tels qu'à
eux tous ils aient chacun des droits exigés. Dans `badges.py`, `DROITS` donne l'ordre des bits et `masque` est
écrit. Complète :

- **`noms(m)`** : la liste des droits présents dans le masque `m`, dans l'ordre de `DROITS`. `ValueError` si
  `m` est négatif ou contient un bit au-delà du dernier droit.
- **`plus_petite_equipe(badges, exiges)`** : `badges[r]` est la liste des droits du robot `r`, `exiges` celle
  des droits exigés. Renvoie la liste triée des numéros de robots d'une équipe la plus petite possible qui
  couvre tous les droits exigés ; s'il y en a plusieurs, n'importe laquelle convient. `[]` si rien n'est
  exigé, `None` si aucune équipe ne convient.

Il peut y avoir jusqu'à 16 robots.

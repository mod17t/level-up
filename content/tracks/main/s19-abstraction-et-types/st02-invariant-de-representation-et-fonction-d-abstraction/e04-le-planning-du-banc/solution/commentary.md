- `invariantRespecte` compare chaque créneau à son voisin précédent. Un seul test, `fin > debut suivant`, couvre à la fois un
  chevauchement et un mauvais rangement. Une liste vide ou d'un seul créneau n'a pas de paire : la boucle ne tourne pas.
- `annuler` tient en une ligne : `remove(c)` cherche avec `equals`, retire et dit s'il a trouvé. C'est la preuve du cours.
- `changerFin` vérifie tout **avant** de modifier : le créneau existe, le nouveau est valide, le voisin suivant n'est pas
  gêné. Le `set` final est la seule modification, et aucune exception ne peut le suivre. Annuler puis réserver de nouveau
  perdrait le créneau en cas de refus.
- `premierLibre` parcourt les trous : avant le premier créneau, entre deux voisins, après le dernier. `libreDepuis` est la fin de
  la dernière réservation vue, 0 au départ. La comparaison se fait par soustraction (`debut - libreDepuis >= duree`) :
  `libreDepuis + duree` déborderait d'un `int` pour une durée énorme.
- `creneaux()` renvoyait la liste interne : c'est le coupable du ticket. `List.copyOf` ferme la porte, et la récurrence sur les
  appels redevient valable.

## Ticket VOL-1243 · La flotte de robots

Dans `flotte.py`, la dataclass `Robot` est fournie (identifiant, charge en %, zone, en mission ou non). Écris
la classe `Flotte`, qui se manipule comme une collection :

- `Flotte(robots=())` : construite à partir d'un itérable de robots. Deux robots de même identifiant lèvent
  `ValueError("robot en double : <id>")`.
- `len(flotte)` : le nombre de robots ; `for r in flotte` : les robots **par ordre d'identifiant** ;
  `flotte["R-07"]` : le robot, ou `KeyError` s'il est absent ; `"R-07" in flotte` et `robot in flotte` :
  par identifiant (tout autre type de valeur : `False`).
- `ajouter(robot)` : même règle de doublon que le constructeur. `retirer(ident)` : retire et renvoie le robot
  (`KeyError` s'il est absent).
- `disponibles(zone=None, charge_min=30)` : les robots qui ne sont pas en mission, de charge au moins
  `charge_min`, et de la zone donnée si `zone` est fournie ; triés par charge décroissante, puis identifiant.
- `affecter(ident)` : passe le robot en mission. S'il est déjà en mission ou que sa charge est inférieure à 30,
  lève `RuntimeError("robot indisponible : <id>")` sans rien changer. `KeyError` s'il est absent.
- `repr(flotte)` : `Flotte(3 robots, 1 en mission)` (au singulier : `Flotte(1 robot, 0 en mission)`).

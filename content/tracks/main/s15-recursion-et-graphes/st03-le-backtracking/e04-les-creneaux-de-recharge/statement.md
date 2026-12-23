## Ticket VOL-1323 · Les créneaux de recharge

La nuit, les robots passent à la borne de recharge, un seul par créneau. Écris dans `recharge.py` :

**`affecter(robots, creneaux, compatibles, conflits)`**

- `robots` : la liste des robots à placer ; `creneaux` : la liste des créneaux, dans l'ordre chronologique ;
- `compatibles` : un dict robot → ensemble des créneaux qu'il peut utiliser ; un robot absent du dict peut
  utiliser tous les créneaux ;
- `conflits` : une liste de paires `(robot, robot)` qui ne peuvent pas recharger sur deux créneaux **qui se
  suivent** (ils partagent la même équipe de maintenance), dans un sens comme dans l'autre ;
- chaque robot reçoit exactement un créneau, chaque créneau au plus un robot.

Elle renvoie un dict robot → créneau : la **première** affectation valide trouvée en plaçant les robots dans
l'ordre de la liste et en essayant pour chacun les créneaux dans l'ordre chronologique. `None` s'il n'en existe
aucune.

**`nombre_d_affectations(robots, creneaux, compatibles, conflits)`** : le nombre total d'affectations valides.

Une nuit compte au plus une dizaine de robots et de créneaux.

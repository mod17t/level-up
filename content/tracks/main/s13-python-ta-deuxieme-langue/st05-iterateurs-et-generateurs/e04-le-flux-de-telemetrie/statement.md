## Ticket VOL-1253 · Le flux de télémétrie

La passerelle envoie des lignes `R-07;12:00:05;54.2;3.1` (robot, heure, charge en %, vitesse en m/s), une par
robot et par seconde, sans fin. Écris dans `telemetrie.py` :

**`lire_trames(lignes)`**, un générateur de tuples `(robot, heure, charge, vitesse)` (charge et vitesse en
`float`). Sont ignorées sans bruit : les lignes vides ou qui commencent par `#`, et les lignes invalides
(nombre de champs différent de 4, robot ou heure vides, charge qui n'est pas un nombre entre 0 et 100, vitesse
qui n'est pas un nombre positif ou nul). Les espaces autour des champs ne comptent pas.

**`alertes(trames, seuil=20, vitesse_max=6.0)`**, un générateur d'alertes `(type, robot, heure)`, dans l'ordre
des trames :

- `"batterie"` quand la charge d'un robot **passe** sous `seuil` (strictement) : la trame précédente du robot
  était au-dessus ou égale au seuil, ou c'est sa première trame. Tant qu'elle reste en dessous, pas de nouvelle
  alerte ; si elle remonte à `seuil` ou plus, une nouvelle descente donnera une nouvelle alerte ;
- `"vitesse"` quand la vitesse dépasse strictement `vitesse_max`, une fois par épisode de même façon ;
- si les deux arrivent sur la même trame, `"batterie"` d'abord.

**`resume(trames)`** : un dict `robot → {"trames": nombre, "charge_min": plus petite charge}`, robots par ordre
d'identifiant.

`lire_trames` et `alertes` doivent fonctionner sur un flux **sans fin** et ne lire que ce qui est nécessaire.

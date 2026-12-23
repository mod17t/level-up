**`>= 30000`** : « atteint le seuil » inclut le véhicule à exactement 30 000 km. C'est le cas limite du jeu
« limites » : avec `> 30000`, il disparaît.

**`status = 'active'`** exclut à la fois les véhicules vendus (souvent très kilométrés) et ceux déjà à l'atelier.

**Le second critère de tri** rend le résultat **déterministe** : sans lui, deux véhicules au même kilométrage
peuvent sortir dans un ordre différent d'une exécution à l'autre.

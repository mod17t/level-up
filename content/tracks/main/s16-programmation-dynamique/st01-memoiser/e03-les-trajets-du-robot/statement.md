## Ticket VOL-1413 · Les trajets du robot

Un plan de quartier est une liste de chaînes de même longueur : `.` un carrefour ouvert, `#` un carrefour
fermé, `c` un carrefour où attend un colis. Le robot part du coin haut gauche et doit atteindre le coin bas
droit ; à chaque carrefour, il va à droite, en bas, ou en diagonale en bas à droite, sans jamais passer par un
carrefour fermé.

Dans `trajets.py` :

- **`trajets(plan)`** est juste, mais bien trop lente : rends-la instantanée sans changer ses résultats. Un
  départ ou une arrivée fermés donnent 0 trajet.
- **`colis_max(plan)`** : le plus grand nombre de colis qu'un trajet peut ramasser (départ et arrivée compris),
  ou `None` s'il n'existe aucun trajet.

Les plans ont au plus 11 lignes et 11 colonnes.

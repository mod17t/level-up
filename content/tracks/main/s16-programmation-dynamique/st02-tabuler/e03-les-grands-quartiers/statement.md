## Ticket VOL-1423 · Les grands quartiers

Les plans ont le même format qu'à l'étape précédente (`.` ouvert, `#` fermé, `c` colis ; droite, bas ou
diagonale), mais ils mesurent maintenant jusqu'à 200 × 200 carrefours. Dans `collecte.py` :

- **`colis_max(plan)`** est juste mais récursive : elle s'arrête faute de pile sur un grand plan. Réécris-la
  sans récursion, avec les mêmes résultats.
- **`trajet_le_plus_riche(plan)`** : un trajet qui ramasse `colis_max(plan)` colis, sous forme de chaîne de
  mouvements (`d` droite, `b` bas, `x` diagonale). À chaque carrefour, si plusieurs mouvements mènent à un
  trajet aussi riche, préfère `d`, puis `b`, puis `x`. Chaîne vide pour un plan d'un seul carrefour, `None`
  s'il n'existe aucun trajet.

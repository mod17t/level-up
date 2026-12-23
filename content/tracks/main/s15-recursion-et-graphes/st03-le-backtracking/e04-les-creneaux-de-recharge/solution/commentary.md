- Un seul générateur produit toutes les affectations valides, dans l'ordre demandé ; `affecter` prend la
  première (`next(…, None)`), `nombre_d_affectations` les compte. Le parcours n'est écrit qu'une fois.
- L'état partiel tient dans `place` (robot → créneau) et `pris` (créneaux occupés) ; les deux sont restaurés
  après chaque essai (`del`, `discard`).
- `possible` vérifie toutes les contraintes **au moment du placement**, seulement contre les robots déjà
  placés : un conflit avec un robot pas encore placé sera vérifié quand on placera celui-ci.
- Les conflits sont rangés dans les deux sens une fois pour toutes, ce qui évite d'oublier `(R2, R1)`.
- Les positions des créneaux viennent de la liste reçue : « se suivre » est défini par l'ordre chronologique,
  pas par le nom des créneaux.
- `compatibles.get(robot, position)` : un robot absent du dict accepte tous les créneaux (`in` sur un dict
  teste ses clés).
- Un générateur renvoie une copie de l'état (`dict(place)`) : celui qui la reçoit peut la garder, même quand
  le parcours continue.

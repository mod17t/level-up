- `lire_trames` filtre et convertit au fil de l'eau : une ligne lue, une trame donnée (ou aucune), rien n'est
  stocké.
- `alertes` garde deux petits dicts d'état : pour chaque robot, « déjà en alerte batterie ? » et « déjà trop
  rapide ? ». Une alerte ne sort qu'au **changement** d'état ; la mémoire dépend du nombre de robots, pas de la
  durée du flux.
- L'ordre des deux `if` dans la boucle donne l'ordre des alertes d'une même trame.
- `nan` passe `float` mais n'est égal à rien : `valeur == valeur` l'écarte.
- `resume` consomme tout : c'est la seule fonction qui ne peut pas marcher sur un flux sans fin, et c'est
  normal.

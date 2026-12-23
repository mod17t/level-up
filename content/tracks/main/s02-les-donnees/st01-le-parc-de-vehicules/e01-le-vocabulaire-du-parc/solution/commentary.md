- **L'immatriculation** est l'identifiant métier ; en base, chaque véhicule a aussi un `id` technique.
- **En service** veut dire `active` : un véhicule en `maintenance` est déjà à l'atelier, un véhicule `sold` n'est
  plus dans le parc. Si le ticket n'est pas clair sur ce point, c'est une question à poser.
- **Pool** : un véhicule partagé, sans conducteur attitré (`driver_id` vide).
- Le **kilométrage** et la **date de révision** déclenchent l'entretien, selon le premier seuil atteint.

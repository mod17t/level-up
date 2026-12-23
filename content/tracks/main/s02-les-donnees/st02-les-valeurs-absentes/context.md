Un **véhicule de pool** est partagé entre plusieurs salariés : on le réserve pour une journée, il n'a pas de
conducteur attitré. Dans FlottO, sa colonne `driver_id` est vide (`NULL`).

Le gestionnaire de parc s'appuie sur cette liste pour répartir les réservations. Une liste vide lui fait croire
qu'il n'a plus de véhicule partagé : il en loue alors en urgence, au prix fort.

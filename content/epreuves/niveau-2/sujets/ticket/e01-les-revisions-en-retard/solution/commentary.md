**Lire le ticket** : « au premier des deux termes atteint » se traduit par un `||` ; « tous les 15 000 km » signifie
qu'à 15 000 km pile la révision est due (`>=`). Même chose pour 365 jours.

**Les dates** : `diff()` renvoie un `DateInterval` dont la propriété `days` (ou `format('%a')`) donne le nombre total de
jours, années bissextiles comprises. Calculer « 365 jours » à la main avec des mois de 30 jours se trompe.

**`null` d'abord** : on traite le véhicule jamais révisé avant d'appeler `new DateTimeImmutable(null)`, qui
renverrait… la date du jour, sans erreur.

**Les étapes** : chaque méthode fait une chose et se teste seule ; `overdue` ne fait plus que filtrer et trier.

## Ticket VIG-712 · La minute glissante

Une caméra qui envoie trop d'événements en peu de temps est déréglée (ou attaquée). Écris la classe
`BurstDetector` :

- `__construct(int $windowSeconds, int $threshold)` : une fenêtre d'au moins 1 seconde et un seuil d'au moins 1,
  sinon `InvalidArgumentException` ;
- `record(int $timestamp): bool` : enregistre un événement à cet instant (en secondes) et renvoie `true` si, en
  comptant celui-ci, la caméra a envoyé **plus de** `threshold` événements dans la fenêtre qui se termine à cet
  instant. La fenêtre de 60 secondes qui se termine à `t` contient les événements de `t - 59` à `t` inclus.
  Les horodatages arrivent dans l'ordre (égaux autorisés) ; un horodatage antérieur au précédent lève une
  `InvalidArgumentException` ;
- `inWindow(): int` : le nombre d'événements dans la fenêtre qui se termine au dernier horodatage enregistré.

Une caméra peut envoyer des centaines de milliers d'événements dans une fenêtre : chaque appel doit coûter O(1)
amorti.

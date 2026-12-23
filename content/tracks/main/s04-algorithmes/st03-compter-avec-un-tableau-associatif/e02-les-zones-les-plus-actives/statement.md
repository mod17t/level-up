## Ticket VIG-30

Le tableau de bord d'un site affiche le nombre de détections par **zone** (l'entrée, le quai, le parking…).

Complète `ZoneStats::byZone(array $events): array`.

### Critères d'acceptation

- `$events` est une liste d'événements `['zone' => 'Quai', 'camera' => 'CAM-03']`.
- Le résultat associe chaque zone à son nombre de détections : `['Entrée' => 2, 'Quai' => 5]`.
- Les zones sont dans l'ordre **alphabétique** de leur nom (ordre des chaînes).
- Un seul passage sur les événements : un site produit des centaines de milliers d'événements par jour.

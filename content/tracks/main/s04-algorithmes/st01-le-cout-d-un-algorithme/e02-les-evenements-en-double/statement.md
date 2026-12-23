## Ticket VIG-12

Le contrôle des événements en double fait tomber le serveur du site « Entrepôt Nord ». Réécris
`Duplicates::find()` pour qu'il tienne le volume.

### Critères d'acceptation

- `Duplicates::find(array $ids): array` reçoit la liste des identifiants d'événements de la journée.
- Elle renvoie les identifiants présents **au moins deux fois**, **une seule fois chacun**, triés par ordre
  croissant (ordre des chaînes).
- 200 000 événements traités en moins d'une seconde.

### Exemple

```php
Duplicates::find(['EV-7', 'EV-2', 'EV-7', 'EV-9', 'EV-2', 'EV-7']);
// ['EV-2', 'EV-7']
```

L'implémentation actuelle est juste, mais en O(n²) : garde son comportement, change son coût.

## Ticket VIG-35

Quand l'agent clique sur une alerte, Vigie ouvre le segment vidéo qui contient l'instant de l'alerte. Écris
`Segments::find(array $starts, int $t): int`.

### Critères d'acceptation

- `$starts` est la liste des débuts de segments de la journée, en secondes depuis minuit, **triée** par ordre
  croissant, sans doublon.
- Renvoie l'**indice du dernier segment commencé au plus tard à `$t`** (`$starts[$i] <= $t`).
- Renvoie `-1` si `$t` est avant le premier segment, ou s'il n'y a aucun segment.
- 100 000 recherches dans 100 000 segments en moins d'une seconde.

### Exemple

```php
$starts = [0, 600, 1500, 2100];
Segments::find($starts, 700);   // 1 : le segment commencé à 600
Segments::find($starts, 1500);  // 2 : un segment qui commence pile à l'instant
Segments::find($starts, 9000);  // 3 : le dernier
```

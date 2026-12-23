## Ticket VIG-40

Une caméra peut porter plusieurs règles horaires. Deux règles qui se chevauchent produisent un comportement
imprévisible : signale **toutes** les règles concernées à l'installateur.

### Critères d'acceptation

- `Rules::overlapping(array $rules): array` reçoit les règles d'une caméra, dans un ordre quelconque :
  `['id' => 'R-12', 'start' => 480, 'end' => 540]` (minutes depuis minuit, `end` exclu, `start < end`).
- Elle renvoie les identifiants des règles qui chevauchent **au moins une** autre règle, une fois chacun, triés
  par ordre croissant.
- Deux règles qui se touchent (`[480, 540)` et `[540, 600)`) ne se chevauchent pas.
- 50 000 règles vérifiées en moins de deux secondes.

### Exemple

```php
Rules::overlapping([
    ['id' => 'R-1', 'start' => 480, 'end' => 540],   // 8 h - 9 h
    ['id' => 'R-2', 'start' => 540, 'end' => 600],   // 9 h - 10 h : touche R-1
    ['id' => 'R-3', 'start' => 570, 'end' => 720],   // 9 h 30 - 12 h : chevauche R-2
]);
// ['R-2', 'R-3']
```

## Ticket VIG-51

Le tableau de bord d'une caméra reçoit à sa création le nombre d'événements de chaque minute de la journée, puis
répond à des milliers de questions. Complète la classe `Dashboard` :

- **`__construct(array $events)`** : `$events[$m]` est le nombre d'événements (entier ≥ 0) de la minute `$m`.
- **`between(int $from, int $to): int`** : les événements des minutes `$from` à `$to` **incluses**.
  - Une borne hors de la journée est ramenée à la première ou à la dernière minute (`-5` compte comme `0`).
  - Si `$from > $to`, ou si la plage ne touche aucune minute de la journée : `0`.
- **`busiestWindow(int $length): int`** : la minute de début de la fenêtre de `$length` minutes consécutives
  qui compte le plus d'événements ; à égalité, la plus tôt. `InvalidArgumentException` si `$length < 1` ou si
  `$length` dépasse la journée.

Jusqu'à 100 000 minutes et 100 000 questions, en moins d'une seconde ou deux.

### Exemple

```php
$d = new Dashboard([3, 0, 5, 2, 4]);
$d->between(1, 3);     // 7
$d->between(-10, 0);   // 3
$d->between(3, 1);     // 0
$d->busiestWindow(2);  // 2 : minutes 2 et 3, 7 événements
```

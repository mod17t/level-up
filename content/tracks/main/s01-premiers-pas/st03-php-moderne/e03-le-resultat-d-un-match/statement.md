## Ticket ARE-14

Pour calculer le classement, Arène a besoin de deux briques :

- `MatchResult::outcome(int $scored, int $conceded): Outcome` donne l'issue du match pour une équipe ;
- `MatchResult::points(Outcome $outcome): int` donne les points : **victoire 3, nul 1, défaite 0**.

L'enum `Outcome` existe déjà (`src/Outcome.php`) :

```php
enum Outcome: string
{
    case Win = 'V';
    case Draw = 'N';
    case Loss = 'D';
}
```

Complète `src/MatchResult.php`. Utilise `match` dans les deux méthodes.

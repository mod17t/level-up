## Ticket ARE-801 · Le journal d'erreurs de la nuit

Le rapport de nuit utilise `TeamStats` (ci-contre). Les journaux de la semaine contiennent ces trois erreurs :

```
PHP Fatal error:  Uncaught DivisionByZeroError: Division by zero in /app/src/TeamStats.php:15
Stack trace:
#0 /app/src/TeamStats.php(22): TeamStats->goalsPerMatch()
#1 /app/src/Report/NightlyReport.php(31): TeamStats->bestAttack()
#2 /app/bin/nightly.php(12): NightlyReport->run()
#3 {main}
```

```
PHP Warning:  Undefined array key "Ours" in /app/src/TeamStats.php on line 12
PHP Fatal error:  Uncaught TypeError: array_column(): Argument #1 ($array) must be of type array, null given in
/app/src/TeamStats.php:13
Stack trace:
#0 /app/src/TeamStats.php(13): array_column()
#1 /app/src/Report/TeamPage.php(48): TeamStats->goalsPerMatch()
#2 /app/public/index.php(20): TeamPage->show()
#3 {main}
```

```
PHP Fatal error:  Uncaught TypeError: TeamStats::bestAttack(): Return value must be of type string, null returned
in /app/src/TeamStats.php:27
Stack trace:
#0 /app/src/Report/NightlyReport.php(31): TeamStats->bestAttack()
#1 /app/bin/nightly.php(12): NightlyReport->run()
#2 {main}
```

Corrige `TeamStats` pour que ces situations aient un comportement défini :

- une équipe inscrite qui n'a joué aucun match marque en moyenne 0 but par match ;
- demander la moyenne d'une équipe inconnue lève une `InvalidArgumentException` ;
- `bestAttack()` renvoie l'équipe qui marque le plus de buts par match (à égalité, la première dans l'ordre du
  tableau reçu), ou `null` s'il n'y a aucune équipe. Son type de retour devient `?string`.

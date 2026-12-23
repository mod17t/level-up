## Exemple commenté : lire une trace d'import

L'import des scores plante avec :

```
PHP Fatal error:  Uncaught TypeError: Standings::add(): Argument #2 ($goals) must be of type int, string given,
called in /app/src/Import.php on line 42 and defined in /app/src/Standings.php:18
Stack trace:
#0 /app/src/Import.php(42): Standings->add('Lions', '3')
#1 /app/src/Import.php(17): Import->line(Array)
#2 /app/bin/import.php(9): Import->run('scores.csv')
#3 {main}
```

La ligne 42 de `Import.php` :

```php
$this->standings->add($fields[0], $fields[1]);
```

La correction :

```php
if (!ctype_digit($fields[1])) {
    throw new InvalidArgumentException("Ligne {$this->number} : score illisible « {$fields[1]} »");
}
$this->standings->add($fields[0], (int) $fields[1]);
```

Explique comment on passe de ce message à cette correction.

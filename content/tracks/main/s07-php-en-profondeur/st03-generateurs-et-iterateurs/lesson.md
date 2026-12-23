## Le pont avec l'étape précédente

Un relevé de compteur est maintenant un objet immuable, et un statut un enum. Reste à en traiter des **millions**,
chaque nuit, sans que l'import ne s'effondre.

## Le problème de la mémoire

```php
$lines = file('releves.csv');          // 2 Go de texte, en mémoire d'un coup
foreach ($lines as $line) { /* ... */ }
```

PHP limite la mémoire d'un script (`memory_limit`, souvent 128 ou 256 Mo). Le script meurt avant d'avoir traité
la première ligne.

## `yield`

```php
function lines(string $path): Generator
{
    $handle = fopen($path, 'r');
    try {
        while (($line = fgets($handle)) !== false) {
            yield rtrim($line, "\r\n");
        }
    } finally {
        fclose($handle);
    }
}
```

Appeler `lines(...)` **n'exécute rien** : on obtient un générateur. À chaque tour du `foreach`, PHP reprend le corps
de la fonction là où il s'était arrêté, jusqu'au `yield` suivant. Une seule ligne vit en mémoire à la fois. Le
`finally` ferme le fichier même si la boucle s'arrête avant la fin.

## Des étapes qui s'enchaînent

Une étape prend un `iterable` (tableau **ou** générateur) et renvoie un générateur :

```php
/**
 * @param iterable<string> $lines
 * @return Generator<int, string>
 */
function nonEmpty(iterable $lines): Generator
{
    foreach ($lines as $line) {
        if (trim($line) !== '') {
            yield $line;
        }
    }
}

foreach (nonEmpty(lines('releves.csv')) as $line) { /* ... */ }
```

Chaque étape demande un élément à la précédente seulement quand on lui en demande un. C'est le principe des tuyaux
du terminal (`cat | grep | head`), et des flux de Java ou de Python que tu verras plus tard.

## Les pièges

- **Une seule passe** : un générateur déjà parcouru lève une exception si on le reparcourt.
- **Les clés** : `yield $v` numérote les valeurs 0, 1, 2… dans chaque générateur. `iterator_to_array($g)` utilise
  ces clés, et `yield from` peut produire des clés en double qui s'écrasent : passe `false` en second argument pour
  ignorer les clés.
- **La paresse a un prix** : une exception levée au début d'un générateur n'apparaît qu'à la première itération,
  pas à l'appel de la fonction.

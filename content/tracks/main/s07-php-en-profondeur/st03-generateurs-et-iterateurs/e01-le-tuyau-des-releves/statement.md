## Exemple commenté : un tuyau paresseux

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

/** @param iterable<string> $lines */
function speeding(iterable $lines, int $limit): Generator
{
    foreach ($lines as $line) {
        [$plate, , $speed] = explode(';', $line);
        if ((int) $speed > $limit) {
            yield $plate;
        }
    }
}

$found = 0;
foreach (speeding(lines('vitesses.csv'), 130) as $plate) {
    echo $plate, "\n";
    if (++$found === 3) {
        break;
    }
}
```

Le fichier fait plusieurs millions de lignes. Explique ce qui se passe à l'exécution.

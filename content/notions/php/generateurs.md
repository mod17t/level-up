---
title: Les générateurs et les itérables
level: 2
kind: procedural
minutes: 6
summary: Produire les valeurs une par une, à la demande, avec yield, pour traiter des flux trop gros pour la mémoire.
seeAlso: [php.spl]
---
## Le problème

`file()` charge tout un fichier en mémoire. Avec un relevé de télématique de 2 Go, le script s'arrête avec
`Allowed memory size exhausted`.

## `yield`

Une fonction qui contient `yield` renvoie un **générateur**. Son corps ne s'exécute pas à l'appel, mais au fur et à
mesure que quelqu'un demande la valeur suivante :

```php
function lines(string $path): Generator
{
    $h = fopen($path, 'r');
    try {
        while (($line = fgets($h)) !== false) {
            yield rtrim($line, "\n");
        }
    } finally {
        fclose($h);
    }
}

foreach (lines('releves.csv') as $line) { /* une seule ligne en mémoire à la fois */ }
```

## Les règles à connaître

- **Paresse** : rien ne s'exécute tant qu'on n'itère pas. Une étape qui n'est jamais demandée n'est jamais calculée.
- **Une seule passe** : un générateur ne se rembobine pas. Le parcourir deux fois lève une exception.
- `yield $key => $value` fournit aussi les clés ; `yield from $autre` délègue à un autre itérable.
- `iterable` accepte un tableau **ou** un itérateur : une fonction qui prend `iterable` marche avec les deux.
- `iterator_to_array($gen, false)` ramène tout en mémoire : à n'utiliser que sur un flux qu'on sait petit.

## Chaîner

Des générateurs qui prennent un `iterable` et en renvoient un autre se branchent comme des tuyaux : lire, filtrer,
regrouper, sans jamais tout charger.

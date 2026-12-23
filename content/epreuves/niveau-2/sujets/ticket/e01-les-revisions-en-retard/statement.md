## Ticket FLO-318 · Lister les véhicules dont la révision est en retard

> Le garage nous reproche des révisions oubliées. Je veux chaque matin la liste des véhicules à envoyer en révision.
>
> - Une révision est due tous les **15 000 km** ou **tous les ans** (365 jours), au premier des deux termes atteint.
> - Un véhicule qui n'a **jamais** été révisé (date inconnue) est à envoyer.
> - La liste est triée par immatriculation.

Un véhicule est un tableau :

```php
['plate' => 'AB-123-CD', 'km' => 48200, 'lastServiceKm' => 30000, 'lastServiceDate' => '2025-06-10']
// lastServiceDate vaut null si le véhicule n'a jamais été révisé
```

Le ticket est **guidé** : la classe `Maintenance` est découpée en quatre étapes, testées chacune. Fais-les dans
l'ordre.

1. `kmSinceService(array $vehicle): int` : les kilomètres parcourus depuis la dernière révision.
2. `daysSinceService(array $vehicle, string $today): ?int` : les jours écoulés depuis la dernière révision (`null` si
   jamais révisé). `$today` est une date `AAAA-MM-JJ`. Indice de syntaxe : `DateTimeImmutable` et `diff()`.
3. `isDue(array $vehicle, string $today): bool` : vrai si la révision est due (15 000 km **ou** 365 jours atteints, ou
   jamais révisé).
4. `overdue(array $vehicles, string $today): array` : les immatriculations des véhicules à réviser, triées.

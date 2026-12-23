## Ticket FLO-342 · Relevé mensuel du carburant par véhicule

> Les cartes carburant nous envoient la liste des pleins du mois. Je veux un relevé par véhicule : nombre de pleins,
> litres, coût total. Les véhicules qui coûtent le plus en haut.
>
> - Le coût d'un plein, en centimes, est `litres × prix du litre en centimes`.
> - Les pleins à **0 litre ou moins** sont des erreurs de saisie de la station : on les **ignore**.
> - Tri par coût total décroissant ; à coût égal, par immatriculation.

Un plein est un tableau :

```php
['plate' => 'AB-123-CD', 'liters' => 42, 'priceCents' => 189]  // 42 L à 1,89 €
```

Le ticket est **guidé** : la classe `FuelReport` est découpée en trois étapes, testées chacune. Fais-les dans l'ordre.

1. `cost(array $fill): int` : le coût d'un plein, en centimes.
2. `totals(array $fills): array` : un tableau **indexé par immatriculation**, chaque valeur étant
   `['plate' => …, 'fills' => …, 'liters' => …, 'costCents' => …]`. Les pleins invalides sont ignorés.
3. `byVehicle(array $fills): array` : la **liste** des lignes de l'étape 2, dans l'ordre du relevé.

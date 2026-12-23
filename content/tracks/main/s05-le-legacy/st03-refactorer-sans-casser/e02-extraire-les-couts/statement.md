## Ticket FLO-341 · Préparer le terrain

`TcoReport::build` (ci-contre) fait tout en un bloc. Avant d'y corriger quoi que ce soit, l'équipe veut des
briques testables séparément. **Sans changer aucun résultat**, extrais trois méthodes publiques et statiques :

- `fuelCost(array $fills): float` : le coût du carburant ;
- `holdingMonths(string $boughtOn, ?string $soldOn, string $today): int` : la durée de détention en mois complets ;
- `insuranceCost(int $months, float $monthly): float` : le coût de l'assurance.

`build` doit renvoyer exactement les mêmes résultats qu'avant, en s'appuyant sur ces trois méthodes. Les tests
vérifient chaque méthode et le comportement de `build`, cas limites compris.

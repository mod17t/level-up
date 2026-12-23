## Ticket FLO-340 · Corriger le calcul du TCO

> Le TCO est faux pour les véhicules vendus et pour les périodes qui contiennent des mois courts, et la fiche
> plante pour un véhicule neuf (0 km).

Le calcul a été sorti du contrôleur dans `Tco::compute(array $vehicle, string $today): array`, **tel quel**,
bugs compris. Corrige-le.

### Règles métier (validées avec les gestionnaires)

- **Durée** (`months`) : le nombre de **mois complets** du calendrier entre `bought_on` et la fin de détention
  (`sold_on` si le véhicule est vendu, sinon `$today`).
- **TCO** (`total`) : prix d'achat − valeur de revente + carburant + entretien + assurance mensuelle × durée,
  arrondi au centime.
- La **valeur de revente** n'est déduite que si le véhicule est **vendu** (`sold_on` renseigné). Avant, `resale`
  peut contenir une estimation : on ne la déduit pas.
- **Coût au kilomètre** (`per_km`) : TCO ÷ kilomètres, arrondi au millième ; `null` si le véhicule n'a pas encore
  roulé (0 km).

### Exemple

```php
Tco::compute([
    'bought_on' => '2024-01-15', 'sold_on' => '2026-01-15', 'price' => 30000.0, 'resale' => 14000.0,
    'fuel' => 4200.0, 'maintenance' => 1800.0, 'insurance_monthly' => 45.0, 'km' => 60000,
], '2026-11-30');
// ['months' => 24, 'total' => 23080.0, 'per_km' => 0.385]
```

C'est un ticket complet : tout ce que la saison t'a appris sert ici.

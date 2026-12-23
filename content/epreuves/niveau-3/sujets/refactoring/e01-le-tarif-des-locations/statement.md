## Ticket FLO-905 · Sortir le calcul du tarif de `calcul_tarif`

> On doit bientôt ajouter les tarifs du week-end, et personne n'ose toucher à `calcul_tarif`. Avant ça, je veux le
> calcul dans une vraie structure, testable morceau par morceau. **Rien ne doit changer pour les appelants** : la
> page de devis, la facturation et l'export comptable appellent toujours `calcul_tarif`, avec n'importe quels
> paramètres.

Le fichier `src/tarifs.php` contient l'ancienne fonction et la structure attendue, encore vide :

- `VehicleType::fromLabel(string $label)` : le type correspondant au libellé de l'ancien code.
- `RentalPricing::base(VehicleType $type, int $days)` : le prix des jours de location, réductions de durée
  comprises, sans les kilomètres ni les remises client.
- `RentalPricing::extraKm(VehicleType $type, int $days, int $km)` : le prix des kilomètres au-delà du forfait.
- `RentalPricing::total(VehicleType $type, int $days, int $km, string $client = '')` : le prix final, identique à
  celui de `calcul_tarif` pour le même véhicule.
- `calcul_tarif` garde sa signature et **délègue** à `RentalPricing` : elle ne contient plus aucun calcul.

Le comportement actuel de `calcul_tarif` est la spécification, y compris ce qui te paraît étrange : ce n'est pas le
ticket pour le corriger. Les tests cachés comparent ta version à l'ancienne sur un grand nombre de combinaisons. Les
méthodes reçoivent des valeurs déjà valides (`$days` peut être nul ou négatif, comme dans l'ancien code).

**Les tests d'abord** : avant de déplacer une ligne, on fige le comportement par des tests de caractérisation, sur
les frontières de chaque condition (6, 7 et 8 jours ; le forfait de kilomètres pile, en dessous, au-dessus ; chaque
type de client, y compris les inconnus).

**Les données du type dans l'énumération** : prix du jour, kilomètres inclus et prix du kilomètre deviennent des
méthodes de `VehicleType`. `tryFrom` renvoie `null` pour un libellé inconnu, et `?? self::Berline` reproduit la
branche `else` de l'ancien code.

**Les bizarreries conservées** : un seul jour offert, même pour 14 jours ; pas de remise pro sur les utilitaires ;
la remise fidélité appliquée après la remise pro, plancher à zéro ; arrondi à deux décimales à la toute fin. Elles
sont peut-être des bugs, mais les corriger est une autre décision, dans un autre ticket, avec le métier.

**Le piège des comparaisons** : l'ancien code compare avec `==`. Remplacer par `===` est sans risque ici parce que
`calcul_tarif` convertit ses paramètres en chaînes et en entiers avant de déléguer ; sans ces conversions, un appelant
qui passe `'3'` jours obtiendrait une erreur de type.

**La fonction d'origine** garde sa signature et ne fait plus que traduire ses paramètres : tous les appelants
continuent de fonctionner, et le prochain ticket (les tarifs du week-end) se fera dans `RentalPricing`.

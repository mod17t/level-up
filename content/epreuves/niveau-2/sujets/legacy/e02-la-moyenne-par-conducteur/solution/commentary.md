**Le regroupement** : `$res[$t['conducteur']][] = $t['km']` range les kilométrages par conducteur, dans l'ordre où
les conducteurs apparaissent : Ana `[10, 0, 25]`, puis Bob `[7]`.

**`array_filter` sans fonction** retire les valeurs « fausses », dont `0` : le trajet annulé d'Ana disparaît. Il reste
`[10, 25]`, soit 35 km pour 2 trajets au lieu de 3. La somme ne change pas, mais le nombre de trajets baisse : la
moyenne monte.

**`intdiv` tronque** : 35 / 2 = 17,5 devient 17. Ce n'est pas un arrondi au plus proche.

**Le plantage** : un conducteur dont tous les trajets font 0 km n'a plus aucune valeur après le filtre ;
`count($utiles)` vaut 0 et `intdiv` lève une `DivisionByZeroError`.

**La correction** : calculer sur `$kms`, tous les trajets, avec une vraie division arrondie au plus proche :
`round(array_sum($kms) / count($kms))`. Chaque conducteur du rapport a au moins un trajet, donc `count($kms)` ne vaut
jamais 0.

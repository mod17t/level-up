Quand une plaque n'était pas trouvée, `array_search` renvoyait `false`, et l'accès au tableau avec `false` comme clé
lisait l'élément 0 : le premier véhicule de la flotte. Aucune erreur n'était levée, donc personne ne s'en
apercevait. PHPStan l'a vu en lisant le type `int|false`.

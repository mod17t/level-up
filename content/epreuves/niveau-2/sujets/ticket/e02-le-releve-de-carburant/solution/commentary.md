**Des centimes entiers** : multiplier des entiers évite les erreurs d'arrondi des flottants (`0.1 + 0.2`). On ne
convertit en euros qu'à l'affichage.

**Regrouper avec un tableau associatif** : la clé est l'immatriculation ; `??=` crée la ligne au premier plein du
véhicule. Le filtre des pleins invalides se fait **avant**, pour qu'un véhicule n'ayant que des pleins à 0 litre
n'apparaisse pas.

**Le tri à deux clés** : comparer des tableaux avec `<=>` compare élément par élément. Mettre `$b` à gauche pour le
coût (décroissant) et `$a` à gauche pour la plaque (croissante) écrit les deux sens en une ligne.

**`array_values`** : le relevé est une liste ; `usort` renumérote déjà les clés, mais l'intention est explicite.

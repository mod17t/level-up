**Trier par début** : une fois triées, une réservation ne peut se fusionner qu'avec le **dernier** créneau
construit. Toutes les précédentes finissent avant lui.

**`<=` et non `<`** : la consigne fusionne aussi les réservations qui se touchent (`[530, 570]` et `[570, 590]`).

**`max` pour la fin** : une réservation incluse dans le créneau (`[490, 500]` dans `[480, 590]`) ne doit pas le
raccourcir.

**Le coût** : O(n log n) pour le tri, O(n) pour la fusion.

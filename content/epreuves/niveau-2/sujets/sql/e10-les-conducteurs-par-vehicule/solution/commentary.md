**`COUNT(DISTINCT driver_id)`** compte les valeurs différentes de la colonne dans chaque groupe. `COUNT(*)` compterait
les trajets.

**Les `NULL`** : `COUNT(colonne)`, avec ou sans `DISTINCT`, ignore les `NULL`. Un véhicule qui n'a que des trajets sans
conducteur garde sa ligne, avec 0.

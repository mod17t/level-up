**La jointure interne** garde les couples (véhicule, conducteur) qui se correspondent : un véhicule sans conducteur
(`driver_id` à `NULL`) ne correspond à personne, un conducteur sans véhicule non plus. C'est exactement la consigne.

**La condition de jointure** relie la clé étrangère `v.driver_id` à la clé primaire `d.id`. Oublier `ON` (ou se
tromper de colonne) fabrique des couples qui n'existent pas.

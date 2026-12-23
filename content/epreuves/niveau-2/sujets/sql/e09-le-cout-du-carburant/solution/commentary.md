**`GROUP BY` + `SUM`** : une ligne par véhicule, avec la somme de ses pleins. Sans regroupement, on obtient une ligne
par plein.

**Jointure interne** : un véhicule sans plein n'a aucune ligne dans `fuel_fills`, il disparaît, comme demandé.

## Les modèles répandus

Le service achats négocie une remise sur les pièces des modèles les plus présents dans le parc : ceux qui comptent
**au moins 3** véhicules.

- Colonnes : `model`, `total` (le nombre de véhicules de ce modèle).
- Seulement les modèles d'au moins 3 véhicules.
- Par nombre décroissant, puis par modèle.

```sql
vehicles(id INT, plate VARCHAR(12), model VARCHAR(30))
```

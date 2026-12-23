## Exemple commenté : le tableur à plat

L'export historique, une ligne par plein :

| plate | agency_name | agency_city | drivers | filled_at | liters | cost |
|---|---|---|---|---|---|---|
| AB-123-CD | Rhône | Lyon | Roux, Morel | 2027-03-02 | 42,5 | 78,20 |
| AB-123-CD | Rhône | Lyon | Roux, Morel | 2027-03-09 | 38,1 | 70,10 |

Les problèmes, un par un :

- `drivers` contient une liste : impossible de chercher proprement les pleins de Morel (1re forme).
- `agency_name` et `agency_city` sont recopiés à chaque plein ; ils décrivent l'agence, pas le plein (3e forme).
- L'export ne dit pas quand Morel a pris le véhicule : l'information se perd.

Le schéma retenu :

```sql
CREATE TABLE agencies (id INT PRIMARY KEY, name VARCHAR(60) NOT NULL UNIQUE, city VARCHAR(60) NOT NULL);
CREATE TABLE vehicles (
  id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL UNIQUE, agency_id INT NOT NULL,
  FOREIGN KEY (agency_id) REFERENCES agencies (id)
);
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(80) NOT NULL);
CREATE TABLE vehicle_drivers (
  vehicle_id INT NOT NULL, driver_id INT NOT NULL, since DATE NOT NULL, until DATE NULL,
  PRIMARY KEY (vehicle_id, driver_id, since),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles (id),
  FOREIGN KEY (driver_id) REFERENCES drivers (id)
);
CREATE TABLE refuels (
  id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL,
  liters DECIMAL(6,2) NOT NULL CHECK (liters > 0), cost DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
);
```

Chaque fait n'est plus qu'à un endroit ; la période de conduite devient une ligne de `vehicle_drivers`. Les clés
étrangères sont déclarées dans une clause `FOREIGN KEY` : MySQL ignore un `REFERENCES` écrit à la suite d'une
colonne.

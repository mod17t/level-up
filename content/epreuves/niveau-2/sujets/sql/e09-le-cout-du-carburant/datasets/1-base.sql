-- description: Trois véhicules, cinq pleins
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE fuel_fills (id INT PRIMARY KEY, vehicle_id INT NOT NULL, cost_cents INT NOT NULL);
INSERT INTO vehicles VALUES (1, 'PL-404-AA'), (2, 'MK-210-BB'), (3, 'JN-777-CC');
INSERT INTO fuel_fills VALUES (1, 1, 8450), (2, 2, 6120), (3, 1, 7990), (4, 3, 5000), (5, 2, 4300);

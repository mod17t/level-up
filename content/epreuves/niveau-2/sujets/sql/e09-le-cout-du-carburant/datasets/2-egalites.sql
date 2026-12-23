-- description: Des totaux égaux et un véhicule sans plein
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE fuel_fills (id INT PRIMARY KEY, vehicle_id INT NOT NULL, cost_cents INT NOT NULL);
INSERT INTO vehicles VALUES (1, 'ZT-500-QQ'), (2, 'BC-500-RR'), (3, 'HH-001-SS');
INSERT INTO fuel_fills VALUES (1, 1, 3000), (2, 2, 1000), (3, 1, 2000), (4, 2, 4000);

-- description: Quatre amendes, dont une payée
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, vehicle_id INT NOT NULL, amount INT NOT NULL, paid TINYINT NOT NULL);
INSERT INTO drivers VALUES (1, 'Gabriel Roche'), (2, 'Alice Fontaine');
INSERT INTO vehicles VALUES (1, 'NB-321-XY'), (2, 'KP-654-ZW');
INSERT INTO fines VALUES (1, 1, 2, 135, 0), (2, 2, 1, 90, 1), (3, 2, 2, 45, 0), (4, 1, 1, 68, 0);

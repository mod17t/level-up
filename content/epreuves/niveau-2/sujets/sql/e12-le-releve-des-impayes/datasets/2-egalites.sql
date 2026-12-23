-- description: Des montants égaux
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, vehicle_id INT NOT NULL, amount INT NOT NULL, paid TINYINT NOT NULL);
INSERT INTO drivers VALUES (1, 'Zoé Laurent'), (2, 'Bastien Giraud'), (3, 'Manon Michel');
INSERT INTO vehicles VALUES (1, 'AA-900-BB'), (2, 'CC-800-DD');
INSERT INTO fines VALUES (7, 3, 1, 90, 0), (3, 1, 2, 90, 0), (5, 2, 1, 135, 1), (9, 2, 2, 90, 0), (4, 1, 1, 35, 0);

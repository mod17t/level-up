-- description: Des véhicules sans conducteur
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, driver_id INT NULL);
INSERT INTO drivers VALUES (1, 'Nora Petit'), (2, 'Bilal Henry'), (3, 'Jade Lemoine');
INSERT INTO vehicles VALUES (1, 'HJ-905-MN', NULL), (2, 'LM-640-TU', 2), (3, 'CD-902-EF', NULL);

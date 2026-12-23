-- description: Quatre conducteurs, tous les véhicules attribués
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, driver_id INT NULL);
INSERT INTO drivers VALUES (1, 'Camille Roux'), (2, 'Yanis Morel'), (3, 'Léa Garnier'), (4, 'Hugo Faure');
INSERT INTO vehicles VALUES (1, 'FG-482-KL', 3), (2, 'AB-123-CD', 1), (3, 'PQ-311-RS', 3);

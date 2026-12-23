-- description: Des notes manquantes
CREATE TABLE inspections (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, score INT NULL);
INSERT INTO inspections VALUES (1, 'GG-100-AA', 8), (2, 'GG-100-AA', 6), (3, 'GG-100-AA', NULL), (4, 'HH-200-BB', 9), (5, 'HH-200-BB', 7);

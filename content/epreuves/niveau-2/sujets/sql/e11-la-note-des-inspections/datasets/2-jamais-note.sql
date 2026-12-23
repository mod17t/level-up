-- description: Un véhicule jamais noté
-- hidden: true
CREATE TABLE inspections (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, score INT NULL);
INSERT INTO inspections VALUES (1, 'KK-300-CC', NULL), (2, 'KK-300-CC', NULL), (3, 'JJ-400-DD', 10), (4, 'JJ-400-DD', NULL), (5, 'JJ-400-DD', 5), (6, 'LL-500-EE', 4);

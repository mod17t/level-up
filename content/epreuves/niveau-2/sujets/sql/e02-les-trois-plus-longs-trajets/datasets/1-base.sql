-- description: Cinq trajets de longueurs différentes
CREATE TABLE trips (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, km INT NOT NULL);
INSERT INTO trips VALUES (1, 'AA-101-AA', 42), (2, 'BB-202-BB', 310), (3, 'AA-101-AA', 125), (4, 'CC-303-CC', 18), (5, 'BB-202-BB', 260);

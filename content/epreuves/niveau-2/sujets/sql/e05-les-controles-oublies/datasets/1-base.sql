-- description: Des contrôles récents et anciens
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, last_inspection DATE NULL);
INSERT INTO vehicles VALUES (1, 'GH-220-JK', '2023-05-14'), (2, 'AB-410-CD', '2025-02-03'), (3, 'ZX-901-WV', '2024-11-30'), (4, 'LM-555-NP', '2024-12-01');

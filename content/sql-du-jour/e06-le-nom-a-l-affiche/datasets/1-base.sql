-- description: Quatre artistes, dont deux sans nom de scène
CREATE TABLE artists (id INT PRIMARY KEY, legal_name VARCHAR(60) NOT NULL, stage_name VARCHAR(60) NULL);
INSERT INTO artists VALUES (1, 'Marion Lefèvre', 'Mira'), (2, 'Antoine Brun', NULL), (3, 'Sofia Ndiaye', 'Ondine'), (4, 'Bastien Colas', NULL);

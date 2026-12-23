-- description: Le tri mêle noms de scène et noms civils
-- hidden: true
CREATE TABLE artists (id INT PRIMARY KEY, legal_name VARCHAR(60) NOT NULL, stage_name VARCHAR(60) NULL);
INSERT INTO artists VALUES (1, 'Zélie Marchand', NULL), (2, 'Aurélien Roy', 'Zorro'), (3, 'Yves Hamel', 'Basalte'), (4, 'Clara Dumas', NULL);

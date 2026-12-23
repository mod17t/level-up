-- description: Trois modèles, dont un isolé
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL);
INSERT INTO vehicles VALUES (1, 'AA-001-AA', 'Kangoo'), (2, 'AA-002-AA', 'Partner'), (3, 'AA-003-AA', 'Kangoo'), (4, 'AA-004-AA', 'Kangoo'),
  (5, 'AA-005-AA', 'Master'), (6, 'AA-006-AA', 'Kangoo'), (7, 'AA-007-AA', 'Partner');

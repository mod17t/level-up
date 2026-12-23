-- description: Des modèles à exactement 3 véhicules
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL);
INSERT INTO vehicles VALUES (1, 'BB-001-BB', 'Trafic'), (2, 'BB-002-BB', 'Berlingo'), (3, 'BB-003-BB', 'Trafic'), (4, 'BB-004-BB', 'Berlingo'),
  (5, 'BB-005-BB', 'Trafic'), (6, 'BB-006-BB', 'Berlingo'), (7, 'BB-007-BB', 'Zoe'), (8, 'BB-008-BB', 'Zoe');

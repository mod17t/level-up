-- description: Des véhicules vendus qui changent le compte
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL);
INSERT INTO vehicles VALUES
  (1, 'AA-001-AA', 'Zoé', 'active', 9000), (2, 'AA-002-AA', 'Zoé', 'sold', 120000), (3, 'AA-003-AA', 'Zoé', 'sold', 130000),
  (4, 'AA-004-AA', 'Partner', 'active', 20000), (5, 'AA-005-AA', 'Partner', 'active', 30001), (6, 'AA-006-AA', 'Partner', 'sold', 200000),
  (7, 'AA-007-AA', 'Berlingo', 'active', 25000), (8, 'AA-008-AA', 'Berlingo', 'maintenance', 26000), (9, 'AA-009-AA', 'Berlingo', 'active', 25001);

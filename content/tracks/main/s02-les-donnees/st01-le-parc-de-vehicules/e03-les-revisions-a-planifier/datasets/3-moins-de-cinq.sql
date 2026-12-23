-- description: Moins de cinq véhicules en service
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO vehicles VALUES
  (1, 'AA-001-AA', 'Clio', 'active', 1500, '2027-09-01', 1),
  (2, 'AA-002-AA', 'Master', 'sold', 240000, '2024-05-01', NULL),
  (3, 'AA-003-AA', 'Zoé', 'active', 9000, '2027-04-01', 2);

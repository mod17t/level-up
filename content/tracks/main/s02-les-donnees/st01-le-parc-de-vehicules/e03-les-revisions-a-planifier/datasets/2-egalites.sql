-- description: Deux révisions le même jour à la limite des cinq, et des véhicules hors service
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO vehicles VALUES
  (1, 'AA-111-AA', 'Clio', 'active', 1000, '2027-01-10', 1),
  (2, 'ZZ-999-ZZ', 'Clio', 'active', 1000, '2027-01-14', 2),
  (3, 'BB-222-BB', 'Clio', 'sold', 1000, '2026-01-01', NULL),
  (4, 'CC-333-CC', 'Clio', 'active', 1000, '2027-01-11', 3),
  (5, 'DD-444-DD', 'Clio', 'maintenance', 1000, '2026-12-01', 4),
  (6, 'EE-555-EE', 'Clio', 'active', 1000, '2027-01-12', 5),
  (7, 'FF-666-FF', 'Clio', 'active', 1000, '2027-01-13', 6),
  (8, 'GG-777-GG', 'Clio', 'active', 1000, '2027-01-14', 7);

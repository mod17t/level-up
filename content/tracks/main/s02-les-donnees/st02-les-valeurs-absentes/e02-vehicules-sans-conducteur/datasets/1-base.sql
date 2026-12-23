-- description: Deux véhicules de pool parmi des véhicules attribués
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO vehicles VALUES
  (1, 'FG-482-KL', 'Clio', 'active', 41200, '2027-02-10', 3),
  (2, 'HJ-905-MN', 'Kangoo', 'active', 67350, '2026-12-20', NULL),
  (3, 'CD-902-EF', 'Partner', 'active', 33000, '2027-03-05', NULL),
  (4, 'AB-123-CD', '308', 'active', 12800, '2027-06-01', 5);

-- description: Sept véhicules en service, dont une révision en retard
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO vehicles VALUES
  (1, 'FG-482-KL', 'Clio', 'active', 41200, '2027-02-10', 3),
  (2, 'AB-123-CD', '308', 'active', 12800, '2027-06-01', 5),
  (3, 'HJ-905-MN', 'Kangoo', 'active', 67350, '2026-11-20', NULL),
  (4, 'PQ-311-RS', 'Clio', 'active', 29990, '2027-01-15', 8),
  (5, 'LM-640-TU', 'Master', 'active', 98000, '2026-12-28', 9),
  (6, 'VW-118-XY', 'Zoé', 'active', 8000, '2027-09-01', 10),
  (7, 'CD-902-EF', 'Partner', 'active', 33000, '2027-03-05', NULL);

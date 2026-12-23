-- description: Des véhicules sans conducteur mais vendus ou à l'atelier
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO vehicles VALUES
  (1, 'KM-777-BB', 'Trafic', 'sold', 182000, '2025-01-01', NULL),
  (2, 'DE-450-CC', 'Partner', 'maintenance', 55000, '2026-11-30', NULL),
  (3, 'ZX-100-AA', 'Zoé', 'active', 30000, '2027-03-01', NULL),
  (4, 'TT-200-DD', 'Clio', 'active', 45000, '2027-01-02', 0);

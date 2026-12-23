-- description: Conducteurs inactifs avec un véhicule en service, et véhicules hors service
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL, first_name VARCHAR(40) NOT NULL, status VARCHAR(12) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO drivers VALUES (1, 'Roux', 'Léa', 'inactive'), (2, 'Garnier', 'Paul', 'active');
INSERT INTO vehicles VALUES
  (1, 'ZX-100-AA', 'Zoé', 'active', 30000, '2027-03-01', 1),
  (2, 'KM-777-BB', 'Trafic', 'sold', 182000, '2025-01-01', 2),
  (3, 'DE-450-CC', 'Partner', 'maintenance', 55000, '2026-11-30', 2),
  (4, 'TT-200-DD', 'Clio', 'active', 45000, '2027-01-02', 2);

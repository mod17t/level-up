-- description: Des pleins sur deux années, un mois sans plein et des pleins en limite de mois
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO vehicles VALUES (1, 'ZZ-900-AA'), (2, 'BC-210-DE');
INSERT INTO refuels VALUES
  (10, 2, '2026-11-30 23:59:00', 30.00, 54.00), (11, 2, '2026-12-01 00:00:00', 30.00, 55.20),
  (12, 2, '2027-01-02 09:00:00', 31.00, 57.35), (13, 2, '2027-03-15 09:00:00', 29.00, 53.65),
  (14, 1, '2027-03-31 23:59:59', 45.00, 83.25), (15, 1, '2027-03-01 00:00:00', 10.00, 18.50),
  (16, 2, '2027-03-16 09:00:00', 20.00, 37.00), (17, 1, '2027-04-01 00:00:00', 44.00, 81.40);

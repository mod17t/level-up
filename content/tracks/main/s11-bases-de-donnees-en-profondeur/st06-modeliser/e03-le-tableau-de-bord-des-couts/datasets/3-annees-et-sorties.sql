-- description: Dépenses hors 2027, véhicules sortis de la flotte, ex æquo et agence sans dépense
-- hidden: true
CREATE TABLE agencies (id INT PRIMARY KEY, name VARCHAR(60) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, agency_id INT NOT NULL, retired_on DATE NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
CREATE TABLE repairs (id INT PRIMARY KEY, vehicle_id INT NOT NULL, done_on DATE NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO agencies VALUES (1, 'Rhône'), (2, 'Ain'), (3, 'Savoie'), (4, 'Drôme');
INSERT INTO vehicles VALUES
  (1, 'AA-001-AA', 1, NULL), (2, 'AA-002-AA', 1, '2027-06-30'), (3, 'AA-003-AA', 1, '2026-12-31'),
  (4, 'BB-001-BB', 1, NULL), (5, 'CC-001-CC', 2, NULL), (6, 'CC-002-CC', 2, NULL),
  (7, 'DD-001-DD', 3, '2026-06-01'), (8, 'EE-001-EE', 2, '2027-01-01');
INSERT INTO refuels VALUES
  (1, 1, '2026-12-31 23:59:59', 40.00, 500.00), (2, 1, '2027-01-01 00:00:00', 40.00, 100.00),
  (3, 1, '2027-12-31 23:59:59', 10.00, 20.00), (4, 1, '2028-01-01 00:00:00', 40.00, 900.00),
  (5, 2, '2027-03-01 08:00:00', 30.00, 60.00), (6, 3, '2027-01-15 08:00:00', 30.00, 999.00),
  (7, 4, '2027-05-05 08:00:00', 25.00, 50.00), (8, 7, '2027-02-02 08:00:00', 10.00, 18.00);
INSERT INTO repairs VALUES
  (1, 2, '2027-04-01', 60.00), (2, 1, '2026-12-31', 400.00), (3, 4, '2028-01-01', 70.00),
  (4, 3, '2027-02-01', 300.00), (5, 2, '2027-07-15', 0.00);

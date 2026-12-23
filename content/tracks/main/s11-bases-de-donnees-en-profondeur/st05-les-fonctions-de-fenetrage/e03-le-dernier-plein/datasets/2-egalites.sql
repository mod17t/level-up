-- description: Deux pleins à la même minute et des insertions dans le désordre
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO vehicles VALUES (1, 'ZZ-900-AA'), (2, 'BC-210-DE'), (3, 'KL-333-MN');
INSERT INTO refuels VALUES
  (30, 2, '2027-04-10 09:00:00', 40.00, 74.00), (31, 2, '2027-04-10 09:00:00', 39.00, 72.15),
  (17, 1, '2027-05-01 10:00:00', 30.00, 55.50), (40, 1, '2027-04-30 10:00:00', 60.00, 111.00),
  (18, 3, '2027-01-05 06:30:00', 12.00, 22.20);

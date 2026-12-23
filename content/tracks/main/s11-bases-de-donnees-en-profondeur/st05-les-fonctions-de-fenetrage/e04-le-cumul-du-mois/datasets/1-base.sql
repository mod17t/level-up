-- description: Deux véhicules sur trois mois
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO vehicles VALUES (4, 'AB-123-CD'), (9, 'EF-456-GH');
INSERT INTO refuels VALUES
  (1, 4, '2027-01-04 08:00:00', 40.00, 74.00), (2, 4, '2027-01-20 08:00:00', 35.00, 64.75),
  (3, 4, '2027-02-11 08:00:00', 42.00, 77.70), (4, 9, '2027-01-15 18:00:00', 50.00, 92.50),
  (5, 4, '2027-03-02 08:00:00', 39.00, 72.15), (6, 9, '2027-03-28 18:00:00', 48.00, 88.80);

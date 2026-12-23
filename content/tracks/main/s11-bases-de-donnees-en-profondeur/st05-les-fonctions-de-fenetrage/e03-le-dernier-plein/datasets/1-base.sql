-- description: Trois véhicules, dont un sans plein
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO vehicles VALUES (4, 'AB-123-CD'), (9, 'EF-456-GH'), (12, 'IJ-789-KL');
INSERT INTO refuels VALUES
  (1, 4, '2027-03-02 08:10:00', 42.50, 78.20), (2, 9, '2027-03-03 17:45:00', 55.00, 101.75),
  (3, 4, '2027-03-09 07:55:00', 38.10, 70.10), (4, 9, '2027-03-01 12:00:00', 20.00, 37.00);

-- description: Deux agences, trois véhicules, quelques pleins et une réparation
CREATE TABLE agencies (id INT PRIMARY KEY, name VARCHAR(60) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, agency_id INT NOT NULL, retired_on DATE NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
CREATE TABLE repairs (id INT PRIMARY KEY, vehicle_id INT NOT NULL, done_on DATE NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO agencies VALUES (1, 'Rhône'), (2, 'Loire');
INSERT INTO vehicles VALUES (4, 'AB-123-CD', 1, NULL), (9, 'EF-456-GH', 1, NULL), (12, 'IJ-789-KL', 2, NULL);
INSERT INTO refuels VALUES
  (1, 4, '2027-02-03 08:00:00', 40.00, 74.00), (2, 9, '2027-02-05 08:00:00', 50.00, 92.50),
  (3, 12, '2027-03-01 08:00:00', 30.00, 55.50);
INSERT INTO repairs VALUES (1, 4, '2027-04-10', 310.00);

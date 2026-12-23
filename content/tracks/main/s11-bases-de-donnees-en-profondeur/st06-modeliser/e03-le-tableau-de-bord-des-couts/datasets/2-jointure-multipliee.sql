-- description: Un véhicule avec plusieurs pleins et plusieurs réparations
CREATE TABLE agencies (id INT PRIMARY KEY, name VARCHAR(60) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, agency_id INT NOT NULL, retired_on DATE NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
CREATE TABLE repairs (id INT PRIMARY KEY, vehicle_id INT NOT NULL, done_on DATE NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO agencies VALUES (1, 'Rhône');
INSERT INTO vehicles VALUES (4, 'AB-123-CD', 1, NULL), (9, 'EF-456-GH', 1, NULL);
INSERT INTO refuels VALUES
  (1, 4, '2027-01-03 08:00:00', 40.00, 74.00), (2, 4, '2027-02-03 08:00:00', 40.00, 75.00),
  (3, 4, '2027-03-03 08:00:00', 40.00, 76.00), (4, 9, '2027-01-09 08:00:00', 45.00, 83.00);
INSERT INTO repairs VALUES (1, 4, '2027-02-10', 120.00), (2, 4, '2027-05-10', 80.00);

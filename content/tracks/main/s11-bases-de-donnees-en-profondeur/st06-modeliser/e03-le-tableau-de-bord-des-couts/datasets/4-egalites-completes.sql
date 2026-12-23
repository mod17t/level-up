-- description: Trois véhicules au même total et un véhicule dont seule une réparation compte
-- hidden: true
CREATE TABLE agencies (id INT PRIMARY KEY, name VARCHAR(60) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, agency_id INT NOT NULL, retired_on DATE NULL);
CREATE TABLE refuels (id INT PRIMARY KEY, vehicle_id INT NOT NULL, filled_at DATETIME NOT NULL, liters DECIMAL(6,2) NOT NULL, cost DECIMAL(8,2) NOT NULL);
CREATE TABLE repairs (id INT PRIMARY KEY, vehicle_id INT NOT NULL, done_on DATE NOT NULL, cost DECIMAL(8,2) NOT NULL);
INSERT INTO agencies VALUES (5, 'Isère'), (6, 'Ardèche');
INSERT INTO vehicles VALUES (10, 'ZZ-010-ZZ', 5, NULL), (11, 'MM-011-MM', 5, NULL), (12, 'AA-012-AA', 5, NULL), (13, 'QQ-013-QQ', 6, NULL), (14, 'QQ-014-QQ', 6, NULL);
INSERT INTO refuels VALUES
  (1, 10, '2027-06-01 10:00:00', 20.00, 33.33), (2, 11, '2027-06-02 10:00:00', 20.00, 33.33),
  (3, 12, '2027-06-03 10:00:00', 20.00, 33.33), (4, 14, '2027-06-04 10:00:00', 12.00, 1.00);
INSERT INTO repairs VALUES (1, 13, '2027-09-09', 2.00), (2, 13, '2027-09-10', 2.00), (3, 14, '2027-09-11', 1.00), (4, 14, '2027-09-12', 1.00);

-- description: Des relevés insérés dans le désordre et un véhicule avec un seul relevé
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE odometer_readings (id INT PRIMARY KEY, vehicle_id INT NOT NULL, read_on DATE NOT NULL, km INT NOT NULL);
INSERT INTO vehicles VALUES (1, 'ZZ-900-AA'), (2, 'BC-210-DE'), (3, 'KL-333-MN');
INSERT INTO odometer_readings VALUES
  (10, 2, '2027-05-20', 30300), (11, 1, '2027-05-02', 7100), (12, 2, '2027-05-01', 30000),
  (13, 1, '2027-04-02', 7000), (14, 2, '2027-05-04', 30010), (15, 3, '2027-01-10', 500),
  (16, 1, '2027-06-01', 7330);

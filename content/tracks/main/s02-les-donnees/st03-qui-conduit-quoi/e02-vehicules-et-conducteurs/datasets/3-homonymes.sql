-- description: Deux conducteurs du même nom
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL, first_name VARCHAR(40) NOT NULL, status VARCHAR(12) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO drivers VALUES (7, 'Martin', 'Zoé', 'active'), (8, 'Martin', 'Alex', 'active'), (9, 'Durand', 'Lou', 'active');
INSERT INTO vehicles VALUES
  (1, 'AA-001-AA', 'Clio', 'active', 1500, '2027-09-01', 7),
  (2, 'AA-002-AA', 'Master', 'active', 24000, '2027-05-01', 8),
  (3, 'AA-003-AA', 'Zoé', 'active', 9000, '2027-04-01', 7),
  (4, 'AA-004-AA', 'Kangoo', 'active', 9000, '2027-04-01', 9);

-- description: Un conducteur avec deux véhicules et un véhicule de pool
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL, first_name VARCHAR(40) NOT NULL, status VARCHAR(12) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL, next_service_at DATE NOT NULL, driver_id INT NULL);
INSERT INTO drivers VALUES (3, 'Morel', 'Inès', 'active'), (5, 'Benali', 'Karim', 'active');
INSERT INTO vehicles VALUES
  (1, 'FG-482-KL', 'Clio', 'active', 41200, '2027-02-10', 3),
  (2, 'AB-123-CD', '308', 'active', 12800, '2027-06-01', 5),
  (3, 'HJ-905-MN', 'Kangoo', 'active', 67350, '2026-12-20', NULL),
  (4, 'CD-902-EF', 'Partner', 'active', 33000, '2027-03-05', 3);

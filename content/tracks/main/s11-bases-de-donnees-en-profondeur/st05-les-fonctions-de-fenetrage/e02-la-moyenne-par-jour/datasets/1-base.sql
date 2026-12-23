-- description: Deux véhicules, des relevés à intervalles variables
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL);
CREATE TABLE odometer_readings (id INT PRIMARY KEY, vehicle_id INT NOT NULL, read_on DATE NOT NULL, km INT NOT NULL);
INSERT INTO vehicles VALUES (4, 'AB-123-CD'), (9, 'EF-456-GH');
INSERT INTO odometer_readings VALUES
  (1, 4, '2027-03-01', 48200), (2, 4, '2027-03-08', 48650), (3, 4, '2027-03-15', 48910),
  (4, 9, '2027-03-01', 12040), (5, 9, '2027-03-15', 12700);

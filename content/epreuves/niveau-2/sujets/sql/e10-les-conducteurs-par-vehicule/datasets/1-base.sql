-- description: Des conducteurs qui reprennent le même véhicule
CREATE TABLE trips (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, driver_id INT NULL);
INSERT INTO trips VALUES (1, 'AB-111-CD', 1), (2, 'AB-111-CD', 1), (3, 'AB-111-CD', 2), (4, 'EF-222-GH', 3), (5, 'EF-222-GH', 3), (6, 'IJ-333-KL', 2);

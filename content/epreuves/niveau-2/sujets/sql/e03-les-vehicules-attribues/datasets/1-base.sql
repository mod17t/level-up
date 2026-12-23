-- description: Trois conducteurs, quatre véhicules
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, driver_id INT NULL);
INSERT INTO drivers VALUES (1, 'Inès Barbier'), (2, 'Tom Lefèvre'), (3, 'Zoé Marchand');
INSERT INTO vehicles VALUES (1, 'KL-330-AB', 2), (2, 'AZ-901-CD', 1), (3, 'MN-145-EF', 3), (4, 'BC-218-GH', 2);

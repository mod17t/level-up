-- description: Des véhicules sans conducteur, un conducteur sans véhicule, un autre avec trois
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, driver_id INT NULL);
INSERT INTO drivers VALUES (1, 'Malik Garcia'), (2, 'Anaïs Robin'), (3, 'Paul Mercier');
INSERT INTO vehicles VALUES (1, 'RT-404-UV', NULL), (2, 'QS-512-WX', 3), (3, 'CD-777-YZ', 2), (4, 'EF-808-AB', NULL), (5, 'AB-100-CD', 3), (6, 'MN-246-PQ', 3);

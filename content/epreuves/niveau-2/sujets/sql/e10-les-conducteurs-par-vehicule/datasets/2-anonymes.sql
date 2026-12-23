-- description: Des trajets sans conducteur enregistré
-- hidden: true
CREATE TABLE trips (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, driver_id INT NULL);
INSERT INTO trips VALUES (1, 'MN-444-OP', NULL), (2, 'MN-444-OP', 5), (3, 'QR-555-ST', NULL), (4, 'UV-666-WX', 4), (5, 'UV-666-WX', NULL), (6, 'MN-444-OP', 6), (7, 'QR-555-ST', NULL);

-- description: Des amendes des années précédentes
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, issued_on DATE NOT NULL, amount INT NOT NULL);
INSERT INTO drivers VALUES (1, 'Axel Renaud'), (2, 'Mila Gauthier'), (3, 'Ethan Bonnet');
INSERT INTO fines VALUES (1, 1, '2025-12-31', 90), (2, 2, '2026-01-01', 35), (3, 2, '2024-07-14', 135), (4, 3, '2026-12-31', 68), (5, 1, '2027-01-01', 90);

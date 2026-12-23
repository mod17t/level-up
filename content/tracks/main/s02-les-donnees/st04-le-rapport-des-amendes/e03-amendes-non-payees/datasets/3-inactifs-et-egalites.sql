-- description: Conducteurs inactifs et montants égaux
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL, active TINYINT NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, amount DECIMAL(8,2) NOT NULL, paid_at DATETIME NULL);
INSERT INTO drivers VALUES (1, 'Martin', 1), (2, 'Durand', 0), (3, 'Bernard', 1), (4, 'Petit', 1), (5, 'Moreau', 0);
INSERT INTO fines VALUES
  (1, 1, 90.00, NULL), (2, 2, 750.00, NULL), (3, 3, 90.00, NULL),
  (4, 4, 45.00, NULL), (5, 4, 45.00, NULL), (6, 5, 35.00, '2026-01-05 12:00:00');

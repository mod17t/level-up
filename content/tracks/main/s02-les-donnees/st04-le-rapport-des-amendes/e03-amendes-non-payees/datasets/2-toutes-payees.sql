-- description: Des conducteurs dont toutes les amendes sont payées
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL, active TINYINT NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, amount DECIMAL(8,2) NOT NULL, paid_at DATETIME NULL);
INSERT INTO drivers VALUES (1, 'Roux', 1), (2, 'Lefèvre', 1), (3, 'Benali', 1), (4, 'Garnier', 1);
INSERT INTO fines VALUES
  (1, 1, 375.00, NULL),
  (2, 2, 68.00, '2026-09-14 10:00:00'), (3, 2, 135.00, '2026-10-01 08:30:00'),
  (4, 3, 35.00, '2026-11-20 17:45:00'),
  (5, 4, 90.00, NULL), (6, 4, 45.00, NULL);

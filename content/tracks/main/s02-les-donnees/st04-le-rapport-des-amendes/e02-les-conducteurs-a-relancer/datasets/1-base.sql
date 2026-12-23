-- description: Quatre conducteurs, des amendes payées et non payées
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, amount DECIMAL(8,2) NOT NULL, paid_at DATETIME NULL);
INSERT INTO drivers VALUES (1, 'Morel'), (2, 'Benali'), (3, 'Garnier'), (4, 'Lambert');
INSERT INTO fines VALUES
  (1, 1, 135.00, NULL), (2, 1, 90.00, NULL), (3, 1, 45.00, NULL),
  (4, 2, 35.00, NULL), (5, 2, 68.00, '2026-09-01 10:00:00'),
  (6, 3, 135.00, NULL), (7, 3, 135.00, NULL),
  (8, 4, 90.00, '2026-08-12 08:30:00'), (9, 4, 45.00, '2026-08-20 17:00:00');

-- description: Égalités de nombre, homonymes, conducteurs tout juste à 2
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, amount DECIMAL(8,2) NOT NULL, paid_at DATETIME NULL);
INSERT INTO drivers VALUES (10, 'Petit'), (11, 'Petit'), (12, 'Arnaud'), (13, 'Zidane'), (14, 'Colin');
INSERT INTO fines VALUES
  (20, 10, 35.00, NULL), (21, 10, 35.00, NULL),
  (22, 11, 90.00, NULL),
  (23, 12, 135.00, NULL), (24, 12, 135.00, NULL),
  (25, 13, 45.00, NULL), (26, 13, 45.00, NULL), (27, 13, 45.00, '2026-07-01 09:00:00'),
  (28, 14, 68.00, '2026-06-01 09:00:00'), (29, 14, 68.00, '2026-06-02 09:00:00'), (30, 14, 68.00, NULL);

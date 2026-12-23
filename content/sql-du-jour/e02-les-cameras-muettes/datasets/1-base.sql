-- description: Cinq caméras sur deux sites, dont une jamais vue
CREATE TABLE cameras (id INT PRIMARY KEY, name VARCHAR(30) NOT NULL, site VARCHAR(30) NOT NULL, last_seen_at DATETIME NULL);
INSERT INTO cameras VALUES
  (1, 'Quai nord', 'Entrepôt', '2026-12-01 07:58:00'),
  (2, 'Parking', 'Siège', '2026-11-29 23:10:00'),
  (3, 'Hall', 'Siège', '2026-12-01 08:03:00'),
  (4, 'Quai sud', 'Entrepôt', NULL),
  (5, 'Toit', 'Entrepôt', '2026-12-01 08:15:00');

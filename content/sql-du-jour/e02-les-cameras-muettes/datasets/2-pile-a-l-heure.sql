-- description: Une caméra vue pile à 8 h, deux jamais vues
-- hidden: true
CREATE TABLE cameras (id INT PRIMARY KEY, name VARCHAR(30) NOT NULL, site VARCHAR(30) NOT NULL, last_seen_at DATETIME NULL);
INSERT INTO cameras VALUES
  (1, 'Accueil', 'Atelier', '2026-12-01 08:00:00'),
  (2, 'Porte B', 'Atelier', NULL),
  (3, 'Porte A', 'Atelier', NULL),
  (4, 'Cour', 'Atelier', '2026-12-01 07:59:59');

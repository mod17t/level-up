-- description: Deux spectacles le même soir, aucun billet vendu
-- hidden: true
CREATE TABLE shows (id INT PRIMARY KEY, title VARCHAR(60) NOT NULL, starts_at DATETIME NOT NULL);
CREATE TABLE tickets (id INT PRIMARY KEY, show_id INT NOT NULL, buyer VARCHAR(40) NOT NULL);
INSERT INTO shows VALUES (1, 'Zèbre', '2027-03-01 20:00:00'), (2, 'Albatros', '2027-03-01 20:00:00');

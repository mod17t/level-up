-- description: Trois spectacles, dont un sans billet
CREATE TABLE shows (id INT PRIMARY KEY, title VARCHAR(60) NOT NULL, starts_at DATETIME NOT NULL);
CREATE TABLE tickets (id INT PRIMARY KEY, show_id INT NOT NULL, buyer VARCHAR(40) NOT NULL);
INSERT INTO shows VALUES (1, 'Le Malade imaginaire', '2027-01-15 20:30:00'), (2, 'Quatuor à cordes', '2027-01-10 19:00:00'), (3, 'Impro du jeudi', '2027-01-21 21:00:00');
INSERT INTO tickets VALUES (1, 1, 'Inès'), (2, 1, 'Paul'), (3, 2, 'Malik'), (4, 1, 'Zoé');

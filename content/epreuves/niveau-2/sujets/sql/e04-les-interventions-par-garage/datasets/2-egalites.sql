-- description: Des garages à égalité et deux sans intervention
-- hidden: true
CREATE TABLE garages (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE repairs (id INT PRIMARY KEY, garage_id INT NOT NULL, cost INT NOT NULL);
INSERT INTO garages VALUES (1, 'Zénith Auto'), (2, 'Atelier Ouest'), (3, 'Carrosserie Martin'), (4, 'Box 24');
INSERT INTO repairs VALUES (1, 3, 200), (2, 1, 80), (3, 3, 60), (4, 1, 120);

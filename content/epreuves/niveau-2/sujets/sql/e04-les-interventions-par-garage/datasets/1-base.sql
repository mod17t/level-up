-- description: Trois garages, dont un sans intervention
CREATE TABLE garages (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE repairs (id INT PRIMARY KEY, garage_id INT NOT NULL, cost INT NOT NULL);
INSERT INTO garages VALUES (1, 'Garage du Pont'), (2, 'Auto Service Nord'), (3, 'Mécanique Rapide');
INSERT INTO repairs VALUES (1, 1, 320), (2, 2, 150), (3, 1, 90), (4, 1, 410);

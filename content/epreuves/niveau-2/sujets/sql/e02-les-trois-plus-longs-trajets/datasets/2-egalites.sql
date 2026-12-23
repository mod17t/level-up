-- description: Des trajets de même longueur, en tête et en troisième position
-- hidden: true
CREATE TABLE trips (id INT NOT NULL, plate VARCHAR(12) NOT NULL, km INT NOT NULL);
-- Sans clé primaire, la table se lit dans l'ordre d'insertion : les égalités n'y sont pas rangées par id.
INSERT INTO trips VALUES (7, 'PQ-311-RS', 150), (9, 'AB-123-CD', 400), (5, 'FG-482-KL', 150), (2, 'AB-123-CD', 90), (8, 'PQ-311-RS', 400), (3, 'FG-482-KL', 150);

-- description: Un seul joueur a gagné
-- hidden: true
CREATE TABLE players (id INT PRIMARY KEY, pseudo VARCHAR(20) NOT NULL);
CREATE TABLE matches (id INT PRIMARY KEY, winner_id INT NOT NULL, loser_id INT NOT NULL);
INSERT INTO players VALUES (1, 'zinc'), (2, 'bulle'), (3, 'cobalt'), (4, 'azur');
INSERT INTO matches VALUES (1, 3, 1), (2, 3, 2);

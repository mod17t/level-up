-- description: Cinq joueurs, une égalité pour la troisième place
CREATE TABLE players (id INT PRIMARY KEY, pseudo VARCHAR(20) NOT NULL);
CREATE TABLE matches (id INT PRIMARY KEY, winner_id INT NOT NULL, loser_id INT NOT NULL);
INSERT INTO players VALUES (1, 'nova'), (2, 'kraken'), (3, 'pixel'), (4, 'ardoise'), (5, 'moka');
INSERT INTO matches VALUES (1, 2, 1), (2, 2, 3), (3, 3, 4), (4, 1, 5), (5, 2, 5), (6, 4, 1), (7, 3, 2), (8, 5, 4);

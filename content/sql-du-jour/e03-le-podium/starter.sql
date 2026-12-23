SELECT p.pseudo, COUNT(*) AS wins
FROM players p
JOIN matches m ON m.winner_id = p.id
GROUP BY p.id, p.pseudo;

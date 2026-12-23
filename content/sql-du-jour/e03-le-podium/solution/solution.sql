SELECT p.pseudo, COUNT(m.id) AS wins
FROM players p
LEFT JOIN matches m ON m.winner_id = p.id
GROUP BY p.id, p.pseudo
ORDER BY wins DESC, p.pseudo
LIMIT 3;

SELECT s.title, COUNT(t.id) AS sold
FROM shows s
LEFT JOIN tickets t ON t.show_id = s.id
GROUP BY s.id, s.title, s.starts_at
ORDER BY s.starts_at, s.title;

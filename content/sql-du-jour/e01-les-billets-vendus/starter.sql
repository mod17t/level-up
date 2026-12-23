SELECT s.title, COUNT(*) AS sold
FROM shows s
JOIN tickets t ON t.show_id = s.id
GROUP BY s.id, s.title
ORDER BY s.starts_at, s.title;

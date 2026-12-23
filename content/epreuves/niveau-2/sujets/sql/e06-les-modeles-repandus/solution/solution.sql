SELECT model, COUNT(*) AS total
FROM vehicles
GROUP BY model
HAVING COUNT(*) >= 3
ORDER BY total DESC, model;

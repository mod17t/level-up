SELECT model, COUNT(*) AS total
FROM vehicles
GROUP BY model
ORDER BY total DESC, model;

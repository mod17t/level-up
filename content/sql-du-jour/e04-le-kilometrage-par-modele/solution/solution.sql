SELECT model, COUNT(*) AS vehicles, ROUND(AVG(mileage)) AS avg_mileage
FROM vehicles
WHERE status = 'active'
GROUP BY model
HAVING COUNT(*) >= 2
ORDER BY avg_mileage DESC, model;

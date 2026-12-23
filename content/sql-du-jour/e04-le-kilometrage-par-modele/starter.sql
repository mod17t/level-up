SELECT model, COUNT(*) AS vehicles, ROUND(AVG(mileage)) AS avg_mileage
FROM vehicles
GROUP BY model;

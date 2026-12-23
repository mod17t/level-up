SELECT plate, ROUND(AVG(score), 1) AS average
FROM inspections
GROUP BY plate
ORDER BY plate;

SELECT plate, ROUND(AVG(COALESCE(score, 0)), 1) AS average
FROM inspections
GROUP BY plate
ORDER BY plate;

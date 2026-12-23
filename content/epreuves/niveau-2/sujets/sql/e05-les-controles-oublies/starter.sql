SELECT plate
FROM vehicles
WHERE last_inspection < '2024-12-01'
ORDER BY plate;

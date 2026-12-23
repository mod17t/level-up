SELECT plate
FROM vehicles
WHERE last_inspection < '2024-12-01' OR last_inspection IS NULL
ORDER BY plate;

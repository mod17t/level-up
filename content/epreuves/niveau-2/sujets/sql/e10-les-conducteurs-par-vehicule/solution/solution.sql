SELECT plate, COUNT(DISTINCT driver_id) AS drivers
FROM trips
GROUP BY plate
ORDER BY drivers DESC, plate;

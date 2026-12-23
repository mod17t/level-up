SELECT plate, COUNT(*) AS drivers
FROM trips
GROUP BY plate
ORDER BY drivers DESC, plate;

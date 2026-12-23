SELECT d.name, v.plate
FROM vehicles v
JOIN drivers d ON d.id = v.driver_id
ORDER BY d.name, v.plate;

SELECT v.plate, v.model, d.last_name, d.first_name
FROM vehicles v
INNER JOIN drivers d ON d.id = v.driver_id
WHERE v.status = 'active'
ORDER BY d.last_name, d.first_name, v.plate;

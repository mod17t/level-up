SELECT d.name, v.plate, f.amount
FROM fines f
JOIN drivers d ON d.id = f.driver_id
JOIN vehicles v ON v.id = f.vehicle_id
WHERE f.paid = 0
ORDER BY f.amount DESC, f.id;

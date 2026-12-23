SELECT f.driver_id, f.vehicle_id, f.amount
FROM fines f
WHERE f.paid = 0
ORDER BY f.amount DESC, f.id;

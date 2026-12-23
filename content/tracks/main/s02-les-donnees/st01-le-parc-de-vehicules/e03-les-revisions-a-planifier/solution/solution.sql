SELECT plate, next_service_at
FROM vehicles
WHERE status = 'active'
ORDER BY next_service_at, plate
LIMIT 5;

SELECT plate, model
FROM vehicles
WHERE driver_id IS NULL
  AND status = 'active'
ORDER BY plate;

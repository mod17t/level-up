SELECT plate, model
FROM vehicles
WHERE driver_id = NULL
  AND status = 'active'
ORDER BY plate;

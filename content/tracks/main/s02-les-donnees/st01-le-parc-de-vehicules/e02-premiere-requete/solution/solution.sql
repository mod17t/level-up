SELECT plate, model, mileage
FROM vehicles
WHERE status = 'active'
  AND mileage >= 30000
ORDER BY mileage DESC, plate;

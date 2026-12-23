WITH ranked AS (
  SELECT r.vehicle_id, r.filled_at, r.liters, r.cost,
         ROW_NUMBER() OVER (PARTITION BY r.vehicle_id ORDER BY r.filled_at DESC, r.id DESC) AS position
  FROM refuels r
)
SELECT v.plate, ranked.filled_at, ranked.liters, ranked.cost
FROM ranked
JOIN vehicles v ON v.id = ranked.vehicle_id
WHERE ranked.position = 1
ORDER BY v.plate;

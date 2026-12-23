SELECT v.plate, SUM(f.cost_cents) AS total_cents
FROM vehicles v
JOIN fuel_fills f ON f.vehicle_id = v.id
GROUP BY v.id, v.plate
ORDER BY total_cents DESC, v.plate;

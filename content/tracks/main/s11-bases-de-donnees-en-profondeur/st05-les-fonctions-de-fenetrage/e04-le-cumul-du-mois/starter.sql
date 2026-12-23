SELECT v.plate, r.filled_at, r.cost
FROM refuels r
JOIN vehicles v ON v.id = r.vehicle_id
ORDER BY v.plate, r.filled_at;

SELECT v.plate,
       r.read_on,
       r.km - LAG(r.km) OVER w AS driven,
       DATEDIFF(r.read_on, LAG(r.read_on) OVER w) AS days,
       ROUND((r.km - LAG(r.km) OVER w) / DATEDIFF(r.read_on, LAG(r.read_on) OVER w), 1) AS per_day
FROM odometer_readings r
JOIN vehicles v ON v.id = r.vehicle_id
WINDOW w AS (PARTITION BY r.vehicle_id ORDER BY r.read_on)
ORDER BY v.plate, r.read_on;

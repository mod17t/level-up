SELECT plate, year
FROM vehicles
WHERE fuel = 'diesel' AND year < 2018
ORDER BY year, plate;

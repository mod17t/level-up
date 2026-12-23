SELECT name, COALESCE(mobile, landline, 'non renseigné') AS phone
FROM drivers
ORDER BY name;

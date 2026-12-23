<?php

require __DIR__ . '/src/VehicleSearch.php';

/** Base SQLite en mémoire, remplie pour les tests. */
function fleet(array $rows): PDO
{
    $db = new PDO('sqlite::memory:');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->exec('CREATE TABLE vehicles (id INTEGER PRIMARY KEY, plate TEXT NOT NULL, status TEXT NOT NULL)');
    $insert = $db->prepare('INSERT INTO vehicles (plate, status) VALUES (?, ?)');
    foreach ($rows as [$plate, $status]) {
        $insert->execute([$plate, $status]);
    }
    return $db;
}

function sampleFleet(): PDO
{
    return fleet([
        ['AB-145-EF', 'active'], ['AB-123-CD', 'active'], ['AB-999-ZZ', 'sold'], ['AC-111-AA', 'active'],
        ['GH-404-KL', 'maintenance'], ['XY-500-QR', 'active'],
    ]);
}

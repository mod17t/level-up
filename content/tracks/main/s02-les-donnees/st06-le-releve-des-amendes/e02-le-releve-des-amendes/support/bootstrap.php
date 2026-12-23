<?php

require __DIR__ . '/src/FineReport.php';

/**
 * Base SQLite en mémoire.
 *
 * @param list<array{0: string, 1: string, 2: int}> $drivers  [nom, agence, actif]
 * @param list<array{0: ?string, 1: int, 2: ?string}> $fines   [nom du conducteur ou null, montant, payée le]
 */
function fineDb(array $drivers, array $fines): PDO
{
    $db = new PDO('sqlite::memory:');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->exec('CREATE TABLE drivers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, agency TEXT NOT NULL, active INTEGER NOT NULL)');
    $db->exec('CREATE TABLE fines (id INTEGER PRIMARY KEY, driver_id INTEGER, amount_cents INTEGER NOT NULL, paid_at TEXT)');
    $ids = [];
    $insert = $db->prepare('INSERT INTO drivers (name, agency, active) VALUES (?, ?, ?)');
    foreach ($drivers as [$name, $agency, $active]) {
        $insert->execute([$name, $agency, $active]);
        $ids[$name] = (int) $db->lastInsertId();
    }
    $insert = $db->prepare('INSERT INTO fines (driver_id, amount_cents, paid_at) VALUES (?, ?, ?)');
    foreach ($fines as [$name, $amount, $paidAt]) {
        $insert->execute([$name === null ? null : $ids[$name], $amount, $paidAt]);
    }
    return $db;
}

/** L'exemple du ticket, plus une autre agence. */
function lyonDb(): PDO
{
    return fineDb(
        [['Inès', 'Lyon', 1], ['Bruno', 'Lyon', 1], ['Chloé', 'Lyon', 0], ['Malik', 'Nantes', 1]],
        [['Inès', 4500, null], ['Inès', 9000, null], ['Inès', 13500, '2025-03-02'], ['Chloé', 6000, null], ['Malik', 20000, null]],
    );
}

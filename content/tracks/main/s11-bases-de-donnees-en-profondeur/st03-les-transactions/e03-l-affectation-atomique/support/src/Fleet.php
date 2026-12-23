<?php

final class AssignmentRefused extends RuntimeException
{
    public function __construct(private string $reason)
    {
        parent::__construct("affectation refusée : $reason");
    }

    public function reason(): string
    {
        return $this->reason;
    }
}

final class FleetSchema
{
    public static function install(PDO $pdo): void
    {
        $pdo->exec('CREATE TABLE vehicles (id INTEGER PRIMARY KEY, plate TEXT NOT NULL, driver_id INTEGER NULL, status TEXT NOT NULL)');
        $pdo->exec('CREATE TABLE drivers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, active INTEGER NOT NULL)');
        $pdo->exec('CREATE TABLE assignments (id INTEGER PRIMARY KEY, vehicle_id INTEGER NOT NULL, driver_id INTEGER NOT NULL, assigned_at TEXT NOT NULL)');
    }
}

<?php

final class AssignmentService
{
    public function __construct(private PDO $pdo) {}

    public function assign(int $vehicleId, int $driverId, string $at): void
    {
        $this->pdo->prepare('UPDATE vehicles SET driver_id = ?, status = ? WHERE id = ?')
            ->execute([$driverId, 'affecte', $vehicleId]);
        $this->pdo->prepare('INSERT INTO assignments (vehicle_id, driver_id, assigned_at) VALUES (?, ?, ?)')
            ->execute([$vehicleId, $driverId, $at]);
    }
}

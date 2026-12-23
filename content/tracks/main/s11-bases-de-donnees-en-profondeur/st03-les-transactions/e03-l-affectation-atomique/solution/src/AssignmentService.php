<?php

final class AssignmentService
{
    public function __construct(private PDO $pdo)
    {
        $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    }

    public function assign(int $vehicleId, int $driverId, string $at): void
    {
        $nested = $this->pdo->inTransaction();
        if ($nested) {
            $this->pdo->exec('SAVEPOINT assignment');
        } else {
            $this->pdo->beginTransaction();
        }

        try {
            $this->check($vehicleId, $driverId);
            $this->pdo->prepare('UPDATE vehicles SET driver_id = ?, status = ? WHERE id = ?')
                ->execute([$driverId, 'affecte', $vehicleId]);
            $this->pdo->prepare('INSERT INTO assignments (vehicle_id, driver_id, assigned_at) VALUES (?, ?, ?)')
                ->execute([$vehicleId, $driverId, $at]);
        } catch (Throwable $e) {
            if ($nested) {
                $this->pdo->exec('ROLLBACK TO assignment');
                $this->pdo->exec('RELEASE assignment');
            } else {
                $this->pdo->rollBack();
            }
            throw $e;
        }

        if ($nested) {
            $this->pdo->exec('RELEASE assignment');
        } else {
            $this->pdo->commit();
        }
    }

    private function check(int $vehicleId, int $driverId): void
    {
        $vehicle = $this->fetch('SELECT status FROM vehicles WHERE id = ?', [$vehicleId]);
        if ($vehicle === null) {
            throw new AssignmentRefused('vehicule-inconnu');
        }
        if ($vehicle['status'] !== 'disponible') {
            throw new AssignmentRefused('vehicule-indisponible');
        }

        $driver = $this->fetch('SELECT active FROM drivers WHERE id = ?', [$driverId]);
        if ($driver === null) {
            throw new AssignmentRefused('conducteur-inconnu');
        }
        if ((int) $driver['active'] !== 1) {
            throw new AssignmentRefused('conducteur-inactif');
        }

        if ($this->fetch('SELECT id FROM vehicles WHERE driver_id = ?', [$driverId]) !== null) {
            throw new AssignmentRefused('conducteur-deja-affecte');
        }
    }

    /** @return array<string, mixed>|null */
    private function fetch(string $sql, array $params): ?array
    {
        $statement = $this->pdo->prepare($sql);
        $statement->execute($params);
        $row = $statement->fetch(PDO::FETCH_ASSOC);
        return $row === false ? null : $row;
    }
}

<?php

final class VehicleStore
{
    public function __construct(private PDO $pdo)
    {
        $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    }

    public function load(int $id): VehicleState
    {
        $statement = $this->pdo->prepare('SELECT id, odometer, status, version FROM vehicles WHERE id = ?');
        $statement->execute([$id]);
        $row = $statement->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            throw new VehicleNotFound("véhicule $id introuvable");
        }
        return new VehicleState((int) $row['id'], (int) $row['odometer'], (string) $row['status'], (int) $row['version']);
    }

    public function save(VehicleState $state): VehicleState
    {
        $statement = $this->pdo->prepare(
            'UPDATE vehicles SET odometer = ?, status = ?, version = version + 1 WHERE id = ? AND version = ?'
        );
        $statement->execute([$state->odometer, $state->status, $state->id, $state->version]);

        if ($statement->rowCount() === 0) {
            $this->load($state->id);
            throw new StaleVehicle("véhicule {$state->id} modifié depuis la version {$state->version}");
        }
        return new VehicleState($state->id, $state->odometer, $state->status, $state->version + 1);
    }

    public function update(int $id, callable $change, int $attempts = 3): VehicleState
    {
        for ($attempt = 1; ; $attempt++) {
            try {
                return $this->save($change($this->load($id)));
            } catch (StaleVehicle $e) {
                if ($attempt >= $attempts) {
                    throw $e;
                }
            }
        }
    }
}

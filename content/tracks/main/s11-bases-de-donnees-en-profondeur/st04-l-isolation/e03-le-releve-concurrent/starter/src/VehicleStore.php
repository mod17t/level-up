<?php

final class VehicleStore
{
    public function __construct(private PDO $pdo) {}

    public function load(int $id): VehicleState
    {
        $statement = $this->pdo->prepare('SELECT id, odometer, status, version FROM vehicles WHERE id = ?');
        $statement->execute([$id]);
        $row = $statement->fetch(PDO::FETCH_ASSOC);
        return new VehicleState((int) $row['id'], (int) $row['odometer'], $row['status'], (int) $row['version']);
    }

    public function save(VehicleState $state): VehicleState
    {
        $this->pdo->prepare('UPDATE vehicles SET odometer = ?, status = ? WHERE id = ?')
            ->execute([$state->odometer, $state->status, $state->id]);
        return $state;
    }

    public function update(int $id, callable $change, int $attempts = 3): VehicleState
    {
        return $this->save($change($this->load($id)));
    }
}
